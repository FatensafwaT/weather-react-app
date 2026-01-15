import { createTheme, ThemeProvider } from "@mui/material";
import "./App.css";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";
import CloudIcon from "@mui/icons-material/Cloud";
import Button from "@mui/material/Button";
import axios from "axios";
import { useEffect, useState } from "react";
import moment from "moment/min/moment-with-locales";
import { useTranslation } from "react-i18next";

moment.updateLocale("ar", {
  postformat: function (string) {
    return string.replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  },
  meridiem: function (hour) {
    return hour < 12 ? "ص" : "م";
  },
});

const theme = createTheme({
  typography: {
    fontFamily: ["oswald"],
  },
});

let cancelAxios = null;

const toArabicDigits = (value) =>
  String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

function App() {
  const { t, i18n } = useTranslation();
  const [dateAndTime, setDateAndTime] = useState("");
  const [tempState, setTempState] = useState({
    number: null,
    description: "",
    min: null,
    max: null,
    icon: null,
  });

  const [locale, setLocale] = useState("en");
  function handleLanguageClick() {
    setLocale((prev) => (prev === "en" ? "ar" : "en"));
  }

  useEffect(() => {
    const current = locale === "ar" ? "ar" : "en";

    i18n.changeLanguage(current);
    moment.locale(current);

    const tick = () => {
      setDateAndTime(moment().locale(current).format("LLLL"));
    };

    tick();
    const interval = setInterval(tick, 1000);

    return () => clearInterval(interval);
  }, [locale, i18n]);

  useEffect(() => {
    axios
      .get(
        "https://api.openweathermap.org/data/2.5/weather?lat=30.04442&lon=31.23571&appid=fbce28c3cbc06df1a988b32f7a7ff4d1",
        {
          cancelToken: new axios.CancelToken((c) => {
            cancelAxios = c;
          }),
        }
      )
      .then(function (response) {
        const temp = Math.round(response.data.main.temp - 272.15);

        const min = Math.round(response.data.main.temp_min - 272.15);

        const max = Math.round(response.data.main.temp_max - 272.15);

        const description = response.data.weather[0].description;
        const icon = response.data.weather[0].icon;
        setTempState({
          number: temp,
          min: min,
          max: max,
          description: description,
          icon: `https://openweathermap.org/img/wn/${icon}@2x.png`,
        });
      })
      .catch(function (error) {
        console.log(error.toJSON());
      });
    return () => {
      cancelAxios();
    };
  }, []);
  return (
    <div className="App">
      <ThemeProvider theme={theme}>
        <Container
          maxWidth={false}
          style={{
            width: "100vw",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <div
            style={{
              height: "100vh",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                width: "100%",
                padding: "10px",
                borderRadius: "15px",
                boxShadow: "0PX 11PX 1PX RGBA(0,0,0,0.5)",
                backgroundColor: "rgba(255, 255, 255, 0.5)",
              }}
              dir={locale == "en" ? "ltr" : "rtl"}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    justifyContent: "start",
                  }}
                >
                  <Typography variant="h1" style={{ marginLeft: "20px" }}>
                    {t("Egypt")}
                  </Typography>
                  <Typography variant="h5" style={{ marginLeft: "20px" }}>
                    {dateAndTime}
                  </Typography>
                </div>
                <hr></hr>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-around",
                    alignItems: "center",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <Typography variant="h1" style={{ textAlign: "left" }}>
                        {locale === "ar"
                          ? toArabicDigits(tempState.number)
                          : tempState.number}
                      </Typography>

                      <img src={tempState.icon} />
                    </div>
                    <Typography variant="h6">
                      {t(tempState.description)}
                    </Typography>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <h5>
                        {t("min")}:
                        {locale === "ar"
                          ? toArabicDigits(tempState.min)
                          : tempState.min}
                      </h5>

                      <h5 style={{ margin: "0px 5px" }}>|</h5>
                      <h5>
                        {t("max")}:
                        {locale === "ar"
                          ? toArabicDigits(tempState.max)
                          : tempState.max}
                      </h5>
                    </div>
                  </div>
                  <CloudIcon
                    style={{ fontSize: "200px", marginLeft: "20px" }}
                  />
                </div>
              </div>
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "start",
                width: "100%",
                marginTop: "20px",
              }}
            >
              <Button
                style={{ color: "white" }}
                variant="text"
                onClick={handleLanguageClick}
              >
                {locale == "en" ? "Arabic" : "english"}
              </Button>
            </div>
          </div>
        </Container>
      </ThemeProvider>
    </div>
  );
}

export default App;
