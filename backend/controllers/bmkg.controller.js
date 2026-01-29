const axios = require("axios");

// GET /api/bmkg
exports.getGempa = async (req, res) => {
  try {
    const response = await axios.get(
      "https://data.bmkg.go.id/DataMKG/TEWS/autogempa.json"
    );

    res.status(200).json({
      success: true,
      endpoint: "/api/bmkg",
      data: response.data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Gagal mengambil data gempa BMKG",
      error: err.message,
    });
  }
};

// GET /api/bmkg/tsunami
exports.getTsunami = async (req, res) => {
  try {
    const response = await axios.get(
      "https://data.bmkg.go.id/DataMKG/TEWS/tsunami.json"
    );

    res.json({
      success: true,
      endpoint: "/api/bmkg/tsunami",
      data: response.data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Gagal mengambil data tsunami",
      error: err.message,
    });
  }
};

// GET /api/bmkg/gempaterkini
exports.getGempaTerkini = async (req, res) => {
  try {
    const response = await axios.get(
      "https://data.bmkg.go.id/DataMKG/TEWS/GempaTerkini.json"
    );

    res.json({
      success: true,
      endpoint: "/api/bmkg/GempaTerkini",
      data: response.data,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Gagal mengambil data gempa",
      error: err.message,
    });
  }
};
