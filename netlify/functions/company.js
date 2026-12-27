exports.handler = async (event) => {
  const q = (event.queryStringParameters.q || "").trim().toUpperCase();
  if (!q) return { statusCode: 400, body: JSON.stringify({error:"Company name likho"}) };

  const url = `https://mcp.dalalos.in/v1/stocks/${encodeURIComponent(q)}/financials?period_type=annual&limit=1`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${process.env.DALALOS_API_KEY}` }
  });
  const data = await res.json();
  if (!res.ok) return { statusCode: res.status, body: JSON.stringify({error:"Company nahi mili. TCS, INFY, RELIANCE jaisa symbol try karo"}) };

  const p = data.data.periods[0];
  const inc = p.income || {};
  const bs = p.balance_sheet || {};
  const cr = (v) => v == null ? null : Math.round(v / 1e7);

  return {
    statusCode: 200,
    headers: {"Content-Type":"application/json"},
    body: JSON.stringify({
      name: data.data.name,
      symbol: data.data.nse_symbol,
      period: p.fiscal_label,
      sales: cr(inc.revenue),
      profit: cr(inc.net_income),
      totalAssets: cr(bs.total_assets),
      totalLiabilities: cr(bs.total_liabilities),
      debt: cr(bs.total_debt),
      equity: cr(bs.stockholders_equity)
    })
  };
};
