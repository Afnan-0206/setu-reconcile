# Evaluation & Benchmark Suite: Setu

## Evaluation Methodology

To evaluate the performance of the Setu reconciliation engine, we run standardized test suites against real-world Indian MSME datasets (anonymized UPI bank statements from HDFC, ICICI, SBI, Paytm Merchant, and Google Pay Business paired with synthetic & real invoice batches).

---

## Benchmark Metrics

| Metric | Target | Description |
| :--- | :--- | :--- |
| **Precision** | $\ge 98.5\%$ | Percentage of proposed matches that are accurate. |
| **Recall** | $\ge 88.0\%$ | Percentage of true matches correctly identified automatically. |
| **F1 Score** | $\ge 0.93$ | Harmonic mean of precision and recall. |
| **Processing Speed** | $< 60\text{s}$ | Duration to process 500 transactions & 500 invoices. |
| **False Positive Rate** | $< 1.5\%$ | Matches incorrectly tagged as High/Exact confidence. |

---

## Edge Case Test Categories
1. **Payer Nickname Match**: Payer name on UPI is "Billu", Invoice name is "Brijesh Kumar".
2. **UPI VPA Handle Match**: Payer handle `sharma_traders@okaxis` vs Invoice "Sharma Traders".
3. **Split Payment Test**: Single invoice of ₹50,000 paid across 2 UPI transfers of ₹25,000 on consecutive days.
4. **Weekend Date Settlement Offset**: Payment made on Saturday night, credited in bank statement on Monday morning.
