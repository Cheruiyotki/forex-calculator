import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// Main calculation route
app.post("/calculate", (req, res) => {
  const {
    balance,
    riskPercent,
    stopLossPips,
    rrRatio,
    pair,
    quoteRate,
    accountType,
    conversionRateToUSD
  } = req.body;

  const riskMoney = (balance * riskPercent) / 100;

  // Define contract size based on account type
  let contractSize = 100000; // standard
  if (accountType === "mini") contractSize = 10000;
  if (accountType === "micro") contractSize = 1000;

  // Determine pip size
  const pairUpper = (pair || "").toUpperCase();
  const pipSize =
    pairUpper.includes("JPY") || pairUpper.includes("XAU")
      ? 0.01
      : 0.0001;

  // Pip value in quote currency
  const pipValueQuote = pipSize * contractSize;

  // Determine quote currency (e.g., EURUSD -> USD)
  const quoteCurrency = pairUpper.slice(3);

  // Convert pip value to USD (account currency)
  let pipValueAccount;
  if (quoteCurrency === "USD") {
    pipValueAccount = pipValueQuote;
  } else {
    if (!conversionRateToUSD) {
      return res.status(400).json({
        error: "conversionRateToUSD required when quote currency is not USD",
      });
    }
    pipValueAccount = pipValueQuote / conversionRateToUSD;
  }

  // Calculate lot size
  const lotSize = riskMoney / (stopLossPips * pipValueAccount);

  // Calculate reward
  const reward = riskMoney * rrRatio;

  res.json({
    pipSize,
    pipValueAccount: pipValueAccount.toFixed(4),
    riskMoney: riskMoney.toFixed(2),
    lotSize: lotSize.toFixed(3),
    reward: reward.toFixed(2),
  });
});

app.listen(3000, () => {
  console.log("💹 RR Calculator running at http://localhost:3000");
});
