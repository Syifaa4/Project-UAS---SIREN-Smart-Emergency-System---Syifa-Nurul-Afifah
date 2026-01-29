const mapBMKG = (data) => {
  const gempa = data.Infogempa.gempa;

  return {
    event: "EARTHQUAKE",
    magnitude: gempa.Magnitude,
    location: gempa.Wilayah,
    latitude: gempa.Lintang,
    longitude: gempa.Bujur,
    time: gempa.Tanggal + " " + gempa.Jam,
    depth: gempa.Kedalaman
  };
};

module.exports = mapBMKG;
