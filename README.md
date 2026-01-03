# Minted Address Book Scraper

A simple Node.js tool to backup your Minted.com address book to a local CSV file.

## Features

- Opens a browser for manual login (your credentials stay private)
- Automatically clicks through each address entry
- Extracts name and full address information
- Saves everything to a CSV file

## Prerequisites

- Node.js (v14 or higher)
- npm

## Installation

```bash
npm install
```

## Usage

1. Run the scraper:
   ```bash
   npm start
   ```

2. A browser window will open and navigate to the Minted address book page

3. Log in to your Minted account manually in the browser

4. Once you're on the address book page, return to the terminal and press ENTER

5. The scraper will automatically:
   - Click on each address entry to expand it
   - Extract the name and address details
   - Save everything to `addresses.csv`

6. When complete, you'll find your addresses in `addresses.csv` in this directory

## Output

The script creates a CSV file with two columns:
- **Name**: The contact name
- **Address**: The full address (street, city, state, zip, etc.)

## Troubleshooting

If the scraper can't find addresses:
1. The page structure might have changed
2. The browser will pause automatically - you can inspect the page elements
3. Update the selectors in `scraper.js` if needed

## Notes

- This tool uses Playwright for browser automation
- The browser runs in non-headless mode so you can see what's happening
- Your login credentials are never stored or transmitted
- The script includes a small delay between clicks to avoid overwhelming the server
