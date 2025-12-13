// public/js/autoLocationUpload.js
document.addEventListener("DOMContentLoaded", () => {
    const photoInput = document.getElementById("photoInput");
    const latInput = document.getElementById("latitude");
    const lngInput = document.getElementById("longitude");
    const previewBox = document.getElementById("previewBox");
    const photoPreview = document.getElementById("photoPreview");
    const locationInfo = document.getElementById("locationInfo");
  
    async function tryGetLocationAndPreview(file) {
      // preview image
      const url = URL.createObjectURL(file);
      photoPreview.src = url;
      previewBox.style.display = "block";
  
      // get geolocation automatically
      if (!navigator.geolocation) {
        locationInfo.textContent = "Geolocation not supported by browser.";
        return;
      }
  
      locationInfo.textContent = "Detecting location… (allow browser permission)";
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          latInput.value = lat;
          lngInput.value = lon;
  
          const ts = new Date().toLocaleString();
          locationInfo.innerHTML = `Captured: ${ts} <br> Lat: ${lat.toFixed(6)}, Lng: ${lon.toFixed(6)} <br> Image ready to upload.`;
        },
        (err) => {
          console.warn("Geolocation error", err);
          locationInfo.textContent = "Unable to capture location — permission denied or timeout.";
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    }
  
    photoInput.addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      tryGetLocationAndPreview(file);
    });
  
    // optional: before submit ensure lat/lng exist
    const form = document.getElementById("uploadForm");
    form.addEventListener("submit", (e) => {
      if (!latInput.value || !lngInput.value) {
        if (!confirm("Location not captured. Submit without location?")) {
          e.preventDefault();
        }
      }
    });
  });
  