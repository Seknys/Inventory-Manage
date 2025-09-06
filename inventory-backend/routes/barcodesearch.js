const express = require('express');
const router = express.Router();
const { getJson } = require("serpapi");

// GET search by barcode
router.get("/:id", async (req, res) => {
  try {
    const { id } = req.params;

    // Call SerpApi
    getJson(
      {
        engine: "google",
        q: id,                           // search term (barcode in this case)
        location: "Ecuador",             // location
        hl: "es",                        // language
        gl: "ec",                        // country code
        google_domain: "google.com",     // domain
        api_key: process.env.SERPAPI_KEY // load from env vars
      },
      (data) => {
        if (!data || !data.organic_results) {
          return res.status(404).json({ message: "No results found" });
        }

        // Return only organic results
        res.json(data.organic_results);
      }
    );
  } catch (error) {
    console.error("Error calling SerpApi:", error);
    res.status(500).json({ message: "Error fetching data" });
  }
});

module.exports = router;