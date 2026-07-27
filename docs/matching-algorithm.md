# Multi-Tier Matching Algorithm Specification: Setu

## Core Objective
The Setu Matching Algorithm calculates a composite confidence score $S \in [0, 1]$ for every candidate pair $(T_i, I_j)$, where $T_i$ is a UPI transaction and $I_j$ is an open invoice.

---

## Score Calculation Breakdown

$$S(T_i, I_j) = w_u \cdot S_{utr} + w_a \cdot S_{amount} + w_n \cdot S_{name} + w_d \cdot S_{date}$$

### Weights ($w_k$):
- UTR Match Weight ($w_u$): $0.40$
- Amount Match Weight ($w_a$): $0.30$
- Name Similarity Weight ($w_n$): $0.20$
- Date Proximity Weight ($w_d$): $0.10$

---

## 1. Sub-Score Formulas

### 1.1 UTR / Reference Score ($S_{utr}$)
- If $T_i.utr$ exists in $I_j.notes$ or $I_j.ref_id$: $S_{utr} = 1.0$
- If UTR is partially present (last 6 digits match): $S_{utr} = 0.75$
- Otherwise: $S_{utr} = 0.0$

### 1.2 Amount Score ($S_{amount}$)
- If $T_i.amount == I_j.amount$: $S_{amount} = 1.0$
- If $|T_i.amount - I_j.amount| \le 1.00$ (minor rounding offset): $S_{amount} = 0.95$
- If $T_i.amount < I_j.amount$ (Partial Payment candidate): $S_{amount} = \frac{T_i.amount}{I_j.amount} \times 0.80$
- Otherwise: $S_{amount} = 0.0$

### 1.3 Name Similarity Score ($S_{name}$)
Uses a hybrid approach combining Token Sort Ratio and Jaro-Winkler distance:

$$S_{name} = \max\left(\text{JaroWinkler}(N_T, N_I), \text{TokenSortRatio}(N_T, N_I)\right)$$

Where $N_T$ is the cleaned UPI Payer Name / VPA handle and $N_I$ is the Invoice Customer Name.

### 1.4 Date Proximity Score ($S_{date}$)
Let $\Delta d = |T_i.date - I_j.date|$ in days.
- $\Delta d = 0$ days (Same day): $S_{date} = 1.0$
- $1 \le \Delta d \le 3$ days: $S_{date} = 0.85$
- $4 \le \Delta d \le 7$ days: $S_{date} = 0.60$
- $\Delta d > 7$ days: $S_{date} = 0.20$

---

## 2. Confidence Tier Classification

| Confidence Score ($S$) | Classification | Action |
| :--- | :--- | :--- |
| $S \ge 0.90$ | `EXACT` | Auto-reconcile with high confidence badge. |
| $0.75 \le S < 0.90$ | `HIGH` | Auto-reconcile with evidence breakdown. |
| $0.60 \le S < 0.75$ | `MEDIUM` | Flag for 1-click human verification. |
| $S < 0.60$ | `UNMATCHED` | Placed in unmatched review pool. |
