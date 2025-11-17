async function calculate() {
  const balance = parseFloat(document.getElementById("balance").value);
  const riskPercent = parseFloat(document.getElementById("riskPercent").value);
  const stopLossPips = parseFloat(document.getElementById("stopLossPips").value);
  const rrRatio = parseFloat(document.getElementById("rrRatio").value);
  const pair = document.getElementById("pair").value;
  const quoteRate = parseFloat(document.getElementById("quoteRate").value);
  const conversionRateToUSD = parseFloat(document.getElementById("conversionRateToUSD").value) || null;
  const accountType = document.getElementById("accountType").value;

  const response = await fetch("/calculate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      balance,
      riskPercent,
      stopLossPips,
      rrRatio,
      pair,
      quoteRate,
      conversionRateToUSD,
      accountType
    }),
  });

  const data = await response.json();

  if (data.error) {
    alert(data.error);
    return;
  }

  document.getElementById("riskMoney").textContent = data.riskMoney;
  document.getElementById("lotSize").textContent = data.lotSize;
  document.getElementById("pipValue").textContent = data.pipValueAccount;
  document.getElementById("reward").textContent = data.reward;
}
