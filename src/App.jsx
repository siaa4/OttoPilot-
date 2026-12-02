
import { useState, useRef } from 'react'
import Globe from 'react-globe.gl'
import './App.css'

function App() {
  //access to globe 
  const globeRef = useRef()
//save user input and selected lo
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [isExploring, setIsExploring] = useState(false)
  const [selectedInterest, setSelectedInterest] = useState('')
  const [isZoomedOut, setIsZoomedOut] = useState(false)


  function handleGlobeZoomOut(view){
    setIsZoomedOut(view.altitude > 2.5)
  }

const destinations = [
  { name: 'Paris', lat: 48.8566, lng: 2.3522 },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { name: 'London', lat: 51.5072, lng: -0.1276 },
  { name: 'New York', lat: 40.7128, lng: -74.0060 },
  { name: 'Rome', lat: 41.9028, lng: 12.4964 },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093 },
  { name: 'Dubai', lat: 25.2048, lng: 55.2708 },
]

  const interests = [
    { name: 'Beaches', icon: '🏝️' },
    { name: 'Adventure', icon: '🏔️' },
    { name: 'Culture', icon: '🏛️' },
    { name: 'Food', icon: '🍽️' },
  ]

  const filteredDestinations = destinations.filter((destination) =>
    destination.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Move globe to selected destination
  function selectDestination(destination) {
    setSelectedLocation(destination)
    setSearchQuery(destination.name)
    setIsExploring(true)

    setTimeout(() => {
      globeRef.current?.pointOfView(
        {
          lat: destination.lat,
          lng: destination.lng,
          altitude: 1.8,
        },
        1200
      )
    }, 300)
  }

  // Open centered globe
  function openExplorer() {
    setIsExploring(true)
  }

  // Return to dashboard
  function closeExplorer() {
    setIsExploring(false)
  }

  return (
    <div className={`app ${isExploring ? 'exploring' : ''}`}>

      {/* Navigation */}
      <nav className="navbar">
        <h2>OttoPilot<span>.</span></h2>

        <div className="nav-links">
          <a href="#explore">Explore</a>
          <a href="#trips">My Trips</a>
        </div>
      </nav>

      {/* Main dashboard */}
      <main className="dashboard" id="explore">

        {/* LEFT SIDE */}
        <section className="left-panel">

          <div className="welcome">
            <p className="eyebrow">YOUR PERSONAL TRAVEL COMPANION</p>

            <h1>
              Where to
              <span> next?</span>
            </h1>

            <p className="description">
              Discover new places, plan unforgettable experiences,
              and let Otto take care of the details.
            </p>
          </div>

          {/* Destination search */}
          <div className="search-container">
            <div className="search-box">
              <span>⌕</span>

              <input
                type="text"
                placeholder="Where would you like to go?"
                value={searchQuery}
                onChange={(event) =>
                  setSearchQuery(event.target.value)
                }
              />
            </div>

            {searchQuery && (
              <div className="search-results">
                {filteredDestinations.length > 0 ? (
                  filteredDestinations.map((destination) => (
                    <button
                      key={destination.name}
                      onClick={() => selectDestination(destination)}
                    >
                      {destination.name}
                    </button>
                  ))
                ) : (
                  <p>No destinations found.</p>
                )}
              </div>
            )}
          </div>

          {/* Explore by interest */}
          <div className="interest-section">
            <h3>Explore by interest</h3>

            <div className="interest-grid">
              {interests.map((interest) => (
                <button
                  key={interest.name}
                  className={
                    selectedInterest === interest.name
                      ? 'interest-card active'
                      : 'interest-card'
                  }
                  onClick={() =>
                    setSelectedInterest(interest.name)
                  }
                >
                  <span>{interest.icon}</span>
                  {interest.name}
                </button>
              ))}
            </div>
          </div>

          {/* Trip planning card */}
          <div className="planning-card">
            <div>
              <p className="eyebrow">READY FOR YOUR NEXT ADVENTURE?</p>
              <h3>Let's plan something amazing.</h3>
              <p>Explore the globe to find your next destination.</p>
            </div>

            <button onClick={openExplorer}>
              Explore the world →
            </button>
          </div>

          {/* My Trips preview */}
          <section className="trip-preview" id="trips">
            <div className="section-heading">
              <h3>My Trips</h3>
              <span>View all →</span>
            </div>

            <p>Your saved adventures will appear here.</p>
          </section>

        </section>

        {/* RIGHT SIDE - GLOBE */}
        <section className="right-panel">

          <div className="globe-heading">
            <p>EXPLORE THE WORLD</p>
            <span>Discover somewhere new</span>
          </div>

          <div
            className="globe-click-area"
            onClick={openExplorer}
          >
            <Globe
              ref={globeRef}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
              backgroundColor="rgba(0,0,0,0)"

              //Atmospheric glow surroning globe 

              showAtmosphere ={true}
              atmosphereColor='#9eb0e4'
              atmosphereAltitude={0.18}
              onZoom={handleGlobeZoomOut}

              pointsData={destinations}
              pointLat="lat"
              pointLng="lng"
              pointColor={() => '#c82525'}
              pointRadius={0.4}
              pointAltitude={0.02}
              onPointClick={selectDestination}
              onGlobeClick={openExplorer}
              width={isExploring ? window.innerWidth * 0.9 : window.innerWidth * 0.55}
              height={isExploring ? window.innerHeight * 0.85 : window.innerHeight * 0.75}
            />
          </div>

          <p className="globe-instruction">
            Click the globe to start exploring
          </p>

        </section>

      </main>

      {/* FULL SCREEN GLOBE EXPLORER */}
      {isExploring && (
        <div className="explorer-overlay">
         onZoom={handleGlobeZoomOut}
          <button
            className="back-button"
            onClick={closeExplorer}
          >
            ← Back to OttoPilot
          </button>

          <div className="explorer-title">
            <p>YOUR WORLD AWAITS</p>
            <h2>
              {selectedLocation
                ? selectedLocation.name
                : 'Explore the world'}
            </h2>
            <span>
              Drag to rotate. Scroll to zoom. Select a destination.
            </span>
          </div>

          <div className="explorer-globe">
            <Globe
              ref={globeRef}
              globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
              backgroundColor="rgba(0,0,0,0)"
              pointsData={destinations}
              pointLat="lat"
              pointLng="lng"
              pointColor={() => '#f4a261'}
              pointRadius={0.4}
              pointAltitude={0.02}
              onPointClick={selectDestination}
              width={window.innerWidth * 0.95}
              height={window.innerHeight * 0.85}
            />
          </div>

          <div
  className={`globe-click-area ${
    isZoomedOut ? 'zoomed-out' : ''
  }`}
>
      </div>  
          <div className="explorer-search">
            <input
              type="text"
              placeholder="Search a destination..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />

            {searchQuery && (
              <div className="search-results">
                {filteredDestinations.map((destination) => (
                  <button
                    key={destination.name}
                    onClick={() => selectDestination(destination)}
                  >
                    {destination.name}
                  </button>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

    </div>
    )
}

export default App
