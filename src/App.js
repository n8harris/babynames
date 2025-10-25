import React, { useEffect, useState } from "react";
import { ApolloProvider, useQuery, gql } from "@apollo/client";
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  Button,
  CssBaseline,
  ThemeProvider,
  createTheme,
  IconButton,
  Tooltip,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import Brightness4Icon from "@mui/icons-material/Brightness4";
import Brightness7Icon from "@mui/icons-material/Brightness7";
import ShuffleIcon from "@mui/icons-material/Shuffle";
import ShuffleOnIcon from "@mui/icons-material/ShuffleOn";
import client from "./apolloClient";
import "./styles.css"; // Import your global CSS

// Define your GraphQL query
const GET_ITEMS = gql`
  query BabynamesSearchPageData(
    $pagination: Pagination
    $filters: BabynamesSearchFilterInput
    $sort: BabynameSort
    $skipBabynamesSearch: Boolean!
    $skipBabynameOrigins: Boolean!
  ) {
    babynamesSearch(
      input: { pagination: $pagination, filters: $filters, sort: $sort }
    ) @skip(if: $skipBabynamesSearch) {
      count
      babynameSearches {
        id
        name
        babyname {
          gender
          meaning
          origin
          originDescription
          rank
          longDescription
          __typename
        }
        __typename
      }
      __typename
    }
    babynameOrigins @skip(if: $skipBabynameOrigins) {
      origins
      __typename
    }
  }
`;

// Create a component to fetch and display the data
const ItemAccordion = ({ currentPage, shouldRandomize }) => {
  const [result, setResult] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { loading, error, data } = useQuery(GET_ITEMS, {
    variables: {
      pagination: {
        limit: 500,
        page: currentPage,
      },
      filters: {
        containsChars: "",
        endsWith: "",
        gender: "Female",
        meaning: "",
        origin: "",
        startsWith: "",
        theme: "",
      },
      sort: "PopularityAscending",
      skipBabynamesSearch: false,
      skipBabynameOrigins: true,
    },
  });

  const randomizeResult = (array) => {
    for (let i = array.length - 1; i >= 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  useEffect(() => {
    if (loading) {
      setIsLoading(true);
    }
  }, [loading]);

  useEffect(() => {
    if (!loading) {
      if (!error) {
        if (shouldRandomize) {
          let randomizedResult = [...data.babynamesSearch?.babynameSearches];
          randomizeResult(randomizedResult);
          setResult(randomizedResult);
        } else {
          setResult(data.babynamesSearch?.babynameSearches);
        }
      }
      setIsLoading(false);
    }
  }, [data, loading, error, shouldRandomize]);

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  return (
    <>
      {result
        .filter((item) => item.babyname?.meaning)
        .map((item) => (
          <Accordion key={item.id}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel${item.id}-content`}
              id={`panel${item.id}-header`}
            >
              <Typography>
                <span dangerouslySetInnerHTML={{ __html: item.babyname.meaning }}></span>
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Typography>
                <b>{item.name}</b> - Rank: {item.babyname.rank}
              </Typography>
            </AccordionDetails>
          </Accordion>
        ))}
    </>
  );
};

const fixedButtonContainerStyle = {
  position: "fixed",
  bottom: "20px",
  right: "20px",
  gap: "10px",
  display: "flex",
};

function App() {
  const initialPage = 1;
  const [shouldRandomize, setShouldRandomize] = useState(false);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [darkMode, setDarkMode] = useState(true);

  const theme = createTheme({
    palette: {
      mode: darkMode ? "dark" : "light",
    },
  });

  const onNext = () => {
    setCurrentPage(currentPage + 1);
  };

  const onBack = () => {
    setCurrentPage(currentPage - 1);
  };

  return (
    <ApolloProvider client={client}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <div
          style={{
            width: "100%",
            maxWidth: 800,
            margin: "auto",
            paddingBottom: "80px",
            paddingLeft: "12px",
            paddingRight: "12px",
          }}
        >
          <h1>Baby Name Meanings</h1>
          <ItemAccordion
            currentPage={currentPage}
            shouldRandomize={shouldRandomize}
          />
        </div>
        <div style={fixedButtonContainerStyle}>
          {currentPage !== initialPage ? (
            <Button variant="contained" color="primary" onClick={onBack}>
              Back
            </Button>
          ) : null}
          <Button variant="contained" color="primary" onClick={onNext}>
            Next
          </Button>
          <Tooltip title="Shuffle results" arrow>
            <IconButton
              onClick={() => setShouldRandomize(!shouldRandomize)}
              color="inherit"
            >
              {shouldRandomize ? <ShuffleOnIcon /> : <ShuffleIcon />}
            </IconButton>
          </Tooltip>
          <Tooltip title="Dark/light mode" arrow>
            <IconButton onClick={() => setDarkMode(!darkMode)} color="inherit">
              {darkMode ? <Brightness7Icon /> : <Brightness4Icon />}
            </IconButton>
          </Tooltip>
        </div>
      </ThemeProvider>
    </ApolloProvider>
  );
}

export default App;
