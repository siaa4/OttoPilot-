
import { useState, useRef } from 'react';
import Globe from 'react-globe.gl';
import './App.css';

function App() {
  const globeRef = useRef();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Search for a destination
  const handleSearch = async (event) => {
    event.preventDefault();

    if (!searchQuery.trim()) return;

    setLoading(true);
    setError('');
    setPhotos([]);

    try {
      // Find the destination's coordinates
      const locationResponse = await fetch(
        `https://photon.komoot.io/api/?q=${encodeURIComponent(searchQuery)}&limit=1`
      );

      const locationData = await locationResponse.json();

      if (!locationData.features.length) {
        throw new Error('Destination not found. Try another search.');
      }

      const place = locationData.features[0];
      const coordinates = place.geometry.coordinates;
      const properties = place.properties;

      const destination = {
        name: properties.name,
        country: properties.country || '',
        lat: coordinates[1],
        lng: coordinates[0],
      };

      setSelectedLocation(destination);

      // Move the globe toward the destination
      if (globeRef.current) {
        globeRef.current.pointOfView(
          {
            lat: destination.lat,
            lng: destination.lng,
            altitude: 1.8,
          },
          1500
        );
      }

      // Find pictures of the destination
      const photoResponse = await fetch(
        `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
          destination.name + ' ' + destination.country
        )}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=600&format=json&origin=*`
      );

      const photoData = await photoResponse.json();

      const pages = photoData.query?.pages || {};

      const photoResults = Object.values(pages)
        .filter((page) => page.imageinfo?.[0]?.thumburl)
        .map((page) => ({
          title: page.title,
          url: page.imageinfo[0].thumburl,
        }));

      setPhotos(photoResults);

    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">

      {/* Navigation */}
      <nav className="navbar">
        <h2>✈ OttoPilot</h2>

        <div className="nav-links">
          <a href="#explore">Explore</a>
          <a href="#trips">My Trips</a>
          <a href="#about">About</a>
          <button>Guest Planner</button>
        </div>
      </nav>

      <main>

        {/* Homepage introduction */}
        <section className="hero" id="explore">
          <h1>Where will your next journey take you?</h1>

          <p>
            Explore the world. Discover destinations.
            Build your perfect trip.
          </p>

          {/* Destination search */}
          <form className="search-bar" onSubmit={handleSearch}>
            <input
              type="text"
              placeholder="Search a city or destination..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />

            <button type="submit" disabled={loading}>
              {loading ? 'Searching...' : 'Search'}
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}

          {/* Selected destination */}
          {selectedLocation && (
            <p className="selected-destination">
              Selected destination: {selectedLocation.name}
              {selectedLocation.country &&
                `, ${selectedLocation.country}`}
            </p>
          )}
        </section>

        {/* Interactive globe */}
        <section className="globe-section">
          <Globe
            ref={globeRef}
            width={650}
            height={500}
            backgroundColor="rgba(0,0,0,0)"
            globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
            bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
            showAtmosphere={true}
            atmosphereColor="#4da6ff"
            atmosphereAltitude={0.18}

            // Display searched destinations as markers
            pointsData={selectedLocation ? [selectedLocation] : []}
            pointLat="lat"
            pointLng="lng"
            pointColor={() => '#ffb347'}
            pointAltitude={0.08}
            pointRadius={0.8}
            pointLabel={(point) => point.name}
          />
        </section>

        {/* Destination photos */}
        {selectedLocation && (
          <section className="destination-section">
            <h2>Explore {selectedLocation.name}</h2>

            <p>
              Take a closer look at your destination.
            </p>

            {loading ? (
              <p>Finding destination photos...</p>
            ) : photos.length > 0 ? (
              <div className="photo-gallery">
                {photos.map((photo, index) => (
                  <div className="photo-card" key={index}>
                    <img src={photo.url} alt={photo.title} />
                    <p>{photo.title.replace('File:', '')}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p>No photos were found for this destination.</p>
            )}
          </section>
        )}

        {/* My Trips preview */}
        <section className="trips-section" id="trips">
          <h2>My Trip Library</h2>

          <div className="trip-container">
            <div className="trip-card">
              <h3>Paris Getaway</h3>
              <p>Explore your saved trip.</p>
            </div>

            <div className="trip-card">
              <h3>Japan Adventure</h3>
              <p>Explore your saved trip.</p>
            </div>

            <div className="trip-card add-trip">
              <h3>+ Create a New Trip</h3>
              <p>Start planning your next adventure.</p>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}

export default App;
