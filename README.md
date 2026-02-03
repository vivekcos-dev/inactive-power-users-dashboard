# Inactive Power Users Dashboard

A dynamic, interactive web dashboard for analyzing and retaining inactive power users from Bangalore.

## Features

- **Real-time Analytics**: Interactive charts and visualizations
- **Key Metrics**: Total users, revenue at risk, average booking amounts
- **Priority Segmentation**: HOT, WARM, and COLD leads classification
- **Actionable Insights**: Data-driven recommendations for user retention
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Styling**: Tailwind CSS
- **Charts**: Chart.js
- **Icons**: Font Awesome
- **Hosting**: Vercel

## Key Insights

### User Segments

1. **HOT LEADS** (317 users): Inactive ≤30 days, Value ≥₹25K
   - Immediate action required
   - Revenue at Risk: ₹12.67M

2. **WARM LEADS** (257 users): Inactive 31-60 days, Value ≥₹20K
   - Short-term engagement needed
   - Revenue at Risk: ₹8.80M

3. **COLD LEADS** (375 users): Inactive >60 days, Value ≥₹25K
   - Win-back campaign required
   - Revenue at Risk: ₹12.85M

### Total Impact

- **Total Inactive Users**: 3,412
- **Total Revenue at Risk**: ₹69.96M
- **Average Booking**: ₹20,504
- **Average Days Inactive**: 85 days

## Retention Strategies

### Immediate Actions (7 Days)
- Email campaigns with 15-20% discount
- SMS reminders about unused credits
- Push notifications with time-limited offers

### Short-term Actions (30 Days)
- User surveys to understand pain points
- Loyalty bonuses and extra rewards
- Feature updates and new service highlights

### Long-term Actions (90 Days)
- Deep discount win-back offers (25-30%)
- Account manager outreach for VIP users
- Feedback calls to gather insights

## Local Development

1. Clone the repository
2. Open `index.html` in a web browser
3. Or serve with a local server:
   ```bash
   python3 -m http.server 8000
   # Visit http://localhost:8000
   ```

## Deployment

Deployed on Vercel with continuous deployment from GitHub.

## Data Source

Data extracted from inactive power user analysis for Bangalore region (BLR) as of February 3, 2026.
