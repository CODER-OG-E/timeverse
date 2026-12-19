
import React, { useEffect, useMemo, useState } from 'react';
import './Festivals.css';
import PageNavigation from "../components/PageNavigation";

const regions = [
  'All Regions',
  'Asia',
  'Europe',
  'Africa',
  'North America',
  'South America',
  'Oceania',
];

const countriesByContinent = {
  Asia: [
    'India', 'China', 'Japan', 'Thailand', 'Nepal',
    'Indonesia', 'South Korea', 'Sri Lanka', 'Bangladesh',
    'Vietnam', 'Malaysia', 'Philippines', 'Cambodia',
    'Bhutan', 'Pakistan', 'Singapore', 'Laos',
  ],
  Europe: [
    'Germany', 'France', 'Spain', 'Italy', 'United Kingdom',
    'Greece', 'Netherlands', 'Portugal', 'Switzerland',
    'Ireland', 'Norway', 'Sweden', 'Poland',
  ],
  Africa: [
    'Ethiopia', 'Morocco', 'Egypt', 'South Africa',
    'Nigeria', 'Ghana', 'Kenya', 'Tanzania', 'Malawi',
  ],
  'North America': [
    'United States', 'Canada', 'Mexico', 'Cuba',
    'Jamaica', 'Guatemala',
  ],
  'South America': [
    'Brazil', 'Peru', 'Argentina', 'Colombia',
    'Chile', 'Bolivia', 'Ecuador',
  ],
  Oceania: [
    'Australia', 'New Zealand', 'Fiji',
    'Papua New Guinea', 'Samoa', 'French Polynesia',
  ],
};

const indiaRegions = {
  'North India': [
    'Jammu and Kashmir', 'Himachal Pradesh', 'Punjab',
    'Haryana', 'Uttarakhand', 'Uttar Pradesh',
    'Rajasthan', 'Delhi',
  ],
  'South India': [
    'Andhra Pradesh', 'Telangana', 'Karnataka',
    'Kerala', 'Tamil Nadu',
  ],
  'East India': [
    'West Bengal', 'Odisha', 'Bihar', 'Jharkhand',
  ],
  'West India': [
    'Maharashtra', 'Gujarat', 'Goa',
  ],
  'Central India': [
    'Madhya Pradesh', 'Chhattisgarh',
  ],
  'North-East India': [
    'Assam', 'Arunachal Pradesh', 'Manipur',
    'Meghalaya', 'Mizoram', 'Nagaland', 'Tripura',
    'Sikkim',
  ],
};

const indiaCommunities = [
  'Bengali',
  'Gujarati',
  'Marathi',
  'Punjabi',
  'Tamil',
  'Telugu',
  'Kannada',
  'Malayali',
  'Assamese',
  'Naga',
  'Mizo',
  'Garo',
  'Apatani',
  'Koya',
];

const festivals = [
  {
    name: 'Durga Puja',
    country: 'India',
    region: 'Asia',
    tradition: 'Bengali traditions',
    description: 'Celebrate Goddess Durga through elaborate pandals, artistic idols, rituals and community gatherings.',
    emoji: '🪷',
  },
  {
    name: 'Diwali',
    country: 'India',
    region: 'Asia',
    tradition: 'Indian traditions',
    description: 'Discover the festival of lights and its many regional traditions.',
    emoji: '🪔',
  },
  {
    name: 'Holi',
    country: 'India',
    region: 'Asia',
    tradition: 'Indian traditions',
    description: 'Explore the festival of colours, its stories, regional customs and celebrations.',
    emoji: '🎨',
  },
  {
    name: 'Ganesh Chaturthi',
    country: 'India',
    region: 'Asia',
    tradition: 'Maharashtrian and other traditions',
    description: 'Discover the worship of Lord Ganesha, community celebrations and regional variations.',
    emoji: '🐘',
  },
  {
    name: 'Onam',
    country: 'India',
    region: 'Asia',
    tradition: 'Malayali traditions',
    description: 'Explore Kerala’s harvest celebrations, flower arrangements, feasts and boat races.',
    emoji: '🌼',
  },
  {
    name: 'Bathukamma',
    country: 'India',
    region: 'Asia',
    tradition: 'Telangana traditions',
    description: 'Discover Telangana’s flower festival and its community celebrations.',
    emoji: '🌸',
  },
  {
    name: 'Songkran',
    country: 'Thailand',
    region: 'Asia',
    tradition: 'Thai traditions',
    description: 'Explore Thai New Year celebrations, water traditions and family customs.',
    emoji: '💦',
  },
  {
    name: 'Lunar New Year',
    country: 'China and other countries',
    region: 'Asia',
    tradition: 'East and Southeast Asian traditions',
    description: 'Discover different Lunar New Year celebrations across Asian cultures.',
    emoji: '🧧',
  },
  {
    name: 'Obon',
    country: 'Japan',
    region: 'Asia',
    tradition: 'Japanese traditions',
    description: 'Explore Japanese ancestral remembrance traditions, dances and ceremonies.',
    emoji: '🏮',
  },
  {
    name: 'Cherry Blossom Festivals',
    country: 'Japan',
    region: 'Asia',
    tradition: 'Japanese traditions',
    description: 'Discover hanami, seasonal celebrations and the cultural meaning of cherry blossoms.',
    emoji: '🌸',
  },
  {
    name: 'Christmas',
    country: 'Worldwide',
    region: 'Europe',
    tradition: 'Christian and cultural traditions',
    description: 'Explore Christmas traditions, historical origins and celebrations across countries.',
    emoji: '🎄',
  },
  {
    name: 'Oktoberfest',
    country: 'Germany',
    region: 'Europe',
    tradition: 'Bavarian traditions',
    description: 'Discover the history of this famous Bavarian folk festival.',
    emoji: '🍂',
  },
  {
    name: 'La Tomatina',
    country: 'Spain',
    region: 'Europe',
    tradition: 'Spanish traditions',
    description: 'Explore the history and unusual traditions of this famous tomato festival.',
    emoji: '🍅',
  },
  {
    name: 'Carnival',
    country: 'Brazil',
    region: 'South America',
    tradition: 'Brazilian traditions',
    description: 'Discover samba, costumes, music and the many forms of Brazilian Carnival.',
    emoji: '🎭',
  },
  {
    name: 'Inti Raymi',
    country: 'Peru',
    region: 'South America',
    tradition: 'Andean traditions',
    description: 'Explore the historical Inca festival celebrating the Sun.',
    emoji: '☀️',
  },
  {
    name: 'Day of the Dead',
    country: 'Mexico',
    region: 'North America',
    tradition: 'Mexican traditions',
    description: 'Discover Día de los Muertos, remembrance, colourful altars and family traditions.',
    emoji: '💀',
  },
  {
    name: 'Thanksgiving',
    country: 'United States',
    region: 'North America',
    tradition: 'American traditions',
    description: 'Explore Thanksgiving’s history and how it is celebrated today.',
    emoji: '🦃',
  },
  {
    name: 'Timkat',
    country: 'Ethiopia',
    region: 'Africa',
    tradition: 'Ethiopian Orthodox traditions',
    description: 'Discover Ethiopian Epiphany celebrations, processions and ceremonies.',
    emoji: '⛪',
  },
  {
    name: 'Mawazine',
    country: 'Morocco',
    region: 'Africa',
    tradition: 'Moroccan cultural celebrations',
    description: 'Explore this major international music festival in Morocco.',
    emoji: '🎶',
  },
  {
    name: 'Matariki',
    country: 'New Zealand',
    region: 'Oceania',
    tradition: 'Māori traditions',
    description: 'Discover the Māori New Year and its traditions of remembrance and renewal.',
    emoji: '✨',
  },
];

const indianFestivals = [
  // NORTH INDIA

  {
    name: 'Lohri',
    tradition: 'Punjabi',
    emoji: '🔥',
    state: 'Punjab',
    community: 'Punjabi',
  },
  {
    name: 'Baisakhi',
    tradition: 'Punjabi',
    emoji: '🌾',
    state: 'Punjab',
    community: 'Punjabi',
  },
  {
    name: 'Teej',
    tradition: 'Rajasthani',
    emoji: '🌧️',
    state: 'Rajasthan',
    community: 'Rajasthani',
  },
  {
    name: 'Gangaur',
    tradition: 'Rajasthani',
    emoji: '🌺',
    state: 'Rajasthan',
    community: 'Rajasthani',
  },
  {
    name: 'Kumbh Mela',
    tradition: 'Hindu pilgrimage traditions',
    emoji: '🙏',
    state: 'Uttar Pradesh',
    community: 'Other',
  },
  {
    name: 'Harela',
    tradition: 'Kumaoni',
    emoji: '🌱',
    state: 'Uttarakhand',
    community: 'Other',
  },
  {
    name: 'Hemis Festival',
    tradition: 'Ladakhi Buddhist traditions',
    emoji: '🎭',
    state: 'Jammu and Kashmir',
    community: 'Other',
  },

  // SOUTH INDIA

  {
    name: 'Pongal',
    tradition: 'Tamil',
    emoji: '🍚',
    state: 'Tamil Nadu',
    community: 'Tamil',
  },
  {
    name: 'Thaipusam',
    tradition: 'Tamil',
    emoji: '🙏',
    state: 'Tamil Nadu',
    community: 'Tamil',
  },
  {
    name: 'Ugadi',
    tradition: 'Telugu and Kannada',
    emoji: '🌿',
    state: 'Andhra Pradesh',
    community: 'Telugu',
  },
  {
    name: 'Bathukamma',
    tradition: 'Telangana',
    emoji: '🌸',
    state: 'Telangana',
    community: 'Telugu',
  },
  {
    name: 'Bonalu',
    tradition: 'Telangana',
    emoji: '🥁',
    state: 'Telangana',
    community: 'Telugu',
  },
  {
    name: 'Mysuru Dasara',
    tradition: 'Kannada',
    emoji: '🐘',
    state: 'Karnataka',
    community: 'Kannada',
  },
  {
    name: 'Karaga',
    tradition: 'Kannada',
    emoji: '🏵️',
    state: 'Karnataka',
    community: 'Kannada',
  },
  {
    name: 'Vishu',
    tradition: 'Malayali',
    emoji: '🌼',
    state: 'Kerala',
    community: 'Malayali',
  },
  {
    name: 'Thrissur Pooram',
    tradition: 'Malayali',
    emoji: '🥁',
    state: 'Kerala',
    community: 'Malayali',
  },
  {
    name: 'Onam',
    tradition: 'Malayali',
    emoji: '🌼',
    state: 'Kerala',
    community: 'Malayali',
  },

  // EAST INDIA

  {
    name: 'Saraswati Puja',
    tradition: 'Bengali',
    emoji: '📚',
    state: 'West Bengal',
    community: 'Bengali',
  },
  {
    name: 'Kali Puja',
    tradition: 'Bengali',
    emoji: '🌺',
    state: 'West Bengal',
    community: 'Bengali',
  },
  {
    name: 'Jagaddhatri Puja',
    tradition: 'Bengali',
    emoji: '🌸',
    state: 'West Bengal',
    community: 'Bengali',
  },
  {
    name: 'Rath Yatra',
    tradition: 'Odia',
    emoji: '🛕',
    state: 'Odisha',
    community: 'Other',
  },
  {
    name: 'Nuakhai',
    tradition: 'Odia',
    emoji: '🌾',
    state: 'Odisha',
    community: 'Other',
  },
  {
    name: 'Chhath Puja',
    tradition: 'Bihari',
    emoji: '🌅',
    state: 'Bihar',
    community: 'Other',
  },
  {
    name: 'Sarhul',
    tradition: 'Adivasi traditions',
    emoji: '🌳',
    state: 'Jharkhand',
    community: 'Other',
  },

  // WEST INDIA

  {
    name: 'Ganesh Chaturthi',
    tradition: 'Marathi',
    emoji: '🐘',
    state: 'Maharashtra',
    community: 'Marathi',
  },
  {
    name: 'Gudi Padwa',
    tradition: 'Marathi',
    emoji: '🚩',
    state: 'Maharashtra',
    community: 'Marathi',
  },
  {
    name: 'Navratri',
    tradition: 'Gujarati',
    emoji: '💃',
    state: 'Gujarat',
    community: 'Gujarati',
  },
  {
    name: 'Uttarayan',
    tradition: 'Gujarati',
    emoji: '🪁',
    state: 'Gujarat',
    community: 'Gujarati',
  },
  {
    name: 'Shigmo',
    tradition: 'Goan',
    emoji: '🎨',
    state: 'Goa',
    community: 'Other',
  },

  // CENTRAL INDIA

  {
    name: 'Khajuraho Dance Festival',
    tradition: 'Indian classical arts',
    emoji: '💃',
    state: 'Madhya Pradesh',
    community: 'Other',
  },
  {
    name: 'Bastar Dussehra',
    tradition: 'Adivasi traditions',
    emoji: '🥁',
    state: 'Chhattisgarh',
    community: 'Other',
  },

  // NORTH-EAST INDIA

  {
    name: 'Bihu',
    tradition: 'Assamese',
    emoji: '🌾',
    state: 'Assam',
    community: 'Assamese',
  },
  {
    name: 'Hornbill Festival',
    tradition: 'Naga',
    emoji: '🪶',
    state: 'Nagaland',
    community: 'Naga',
  },
  {
    name: 'Chapchar Kut',
    tradition: 'Mizo',
    emoji: '🎶',
    state: 'Mizoram',
    community: 'Mizo',
  },
  {
    name: 'Wangala',
    tradition: 'Garo',
    emoji: '🥁',
    state: 'Meghalaya',
    community: 'Garo',
  },
  {
    name: 'Ziro Festival of Music',
    tradition: 'Apatani and contemporary music',
    emoji: '🎸',
    state: 'Arunachal Pradesh',
    community: 'Apatani',
  },
  {
    name: 'Yaoshang',
    tradition: 'Meitei',
    emoji: '🎨',
    state: 'Manipur',
    community: 'Other',
  },
  {
    name: 'Kharchi Puja',
    tradition: 'Tripuri',
    emoji: '🙏',
    state: 'Tripura',
    community: 'Other',
  },
  {
    name: 'Losar',
    tradition: 'Sikkimese Buddhist traditions',
    emoji: '🏔️',
    state: 'Sikkim',
    community: 'Other',
  },
];

// ==========================================
// FESTIVAL DATA AND NAVIGATION HELPERS
// ==========================================

// Use the global festival database as the source
// for the continent and country explorer.

const popularWorldFestivals = festivals;

// Combine global and Indian festival records.
// Avoid showing the same Indian festival twice.

const allFestivalRecords = [
  ...festivals,
  ...indianFestivals.map((festival) => ({
    name: festival.name,
    country: 'India',
    region: 'Asia',
    tradition: festival.tradition,
    description: `${festival.name} is celebrated in ${festival.state} as part of ${festival.tradition} traditions.`,
    emoji: festival.emoji,
    state: festival.state,
    community: festival.community,
  })),
].filter((festival, index, array) => {
  return (
    array.findIndex(
      (item) =>
        item.name.toLowerCase() === festival.name.toLowerCase() &&
        item.country === festival.country
    ) === index
  );
});

// Get the Indian region for a state.

const getIndiaRegion = (state) => {
  return Object.entries(indiaRegions).find(
    ([, states]) => states.includes(state)
  )?.[0] || null;
};

// Get unique countries for a continent.

const getCountriesForContinent = (continent) => {
  const countries = allFestivalRecords
    .filter((festival) => festival.region === continent)
    .flatMap((festival) =>
      festival.country.split(' and ')
    );

  return [
    ...new Set([
      ...countriesByContinent[continent] || [],
      ...countries,
    ]),
  ].sort();
};

// ==========================================
// FESTIVALS COMPONENT
// ==========================================

function Festivals() {
  // Main navigation
  const [activeSection, setActiveSection] = useState('discover');

  // Search
  const [search, setSearch] = useState('');

  // Continent and country navigation
  const [selectedContinent, setSelectedContinent] = useState(null);
  const [selectedCountry, setSelectedCountry] = useState(null);

  // India-specific navigation
  const [selectedIndiaRegion, setSelectedIndiaRegion] = useState(null);
  const [selectedIndiaState, setSelectedIndiaState] = useState(null);
  const [selectedIndiaCommunity, setSelectedIndiaCommunity] = useState(null);

  // Festival filtering
  const [selectedRegion, setSelectedRegion] = useState('All Regions');

  // Organise workspace
  const [eventForm, setEventForm] = useState({
    name: '',
    category: 'Religious / Cultural Festival',
    description: '',
    startDate: '',
    endDate: '',
    venue: '',
    address: '',
    organiserName: '',
    organiserPhone: '',
  });

  const [createdEvents, setCreatedEvents] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem('timeverseFestivalEvents') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [previewEvent, setPreviewEvent] = useState(false);
  const [eventMessage, setEventMessage] = useState('');

  // Save drafts in this browser.
  useEffect(() => {
    localStorage.setItem(
      'timeverseFestivalEvents',
      JSON.stringify(createdEvents)
    );
  }, [createdEvents]);

  // Update event form fields.
  const updateEventForm = (event) => {
    const { name, value } = event.target;

    setEventForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create an event draft.
  const createFestivalEvent = (event) => {
    event.preventDefault();

    if (
      eventForm.endDate &&
      eventForm.startDate &&
      eventForm.endDate < eventForm.startDate
    ) {
      setEventMessage(
        'The end date cannot be before the start date.'
      );
      return;
    }

    const newEvent = {
      ...eventForm,
      id: `TVF-${Date.now()}`,
      status: 'Draft',
      createdAt: new Date().toISOString(),
    };

    setCreatedEvents((previous) => [
      newEvent,
      ...previous,
    ]);

    setEventMessage('Your event draft has been saved.');

    setEventForm({
      name: '',
      category: 'Religious / Cultural Festival',
      description: '',
      startDate: '',
      endDate: '',
      venue: '',
      address: '',
      organiserName: '',
      organiserPhone: '',
    });
  };

  // Change the status of a saved event.
  const changeEventStatus = (eventId, newStatus) => {
    setCreatedEvents((previous) =>
      previous.map((item) =>
        item.id === eventId
          ? { ...item, status: newStatus }
          : item
      )
    );
  };

  // Change the selected continent.
 
  // Select or close a continent.
  const handleContinentSelect = (continent) => {

const handleCountrySelect = (country) => {
  setSelectedCountry(country);
  setSelectedIndiaRegion(null);
  setSelectedIndiaState(null);
  setSelectedIndiaCommunity(null);
};

    if (selectedContinent === continent) {
      setSelectedContinent(null);
      setSelectedCountry(null);
      setSelectedIndiaRegion(null);
      setSelectedIndiaState(null);
      setSelectedIndiaCommunity(null);
      return;
    }

    setSelectedContinent(continent);
    setSelectedCountry(null);
    setSelectedIndiaRegion(null);
    setSelectedIndiaState(null);
    setSelectedIndiaCommunity(null);
  };

  // Select a country without closing the continent's country list.
  const handleCountrySelect = (country) => {
    setSelectedCountry(country);
    setSelectedIndiaRegion(null);
    setSelectedIndiaState(null);
    setSelectedIndiaCommunity(null);
  };


  // Reset the geographical explorer.
  const resetExplorer = () => {
    setSelectedContinent(null);
    setSelectedCountry(null);
    setSelectedIndiaRegion(null);
    setSelectedIndiaState(null);
    setSelectedIndiaCommunity(null);
  };

  // Search festivals.
  const filteredFestivals = allFestivalRecords.filter(
    (festival) => {
      const matchesSearch =
        festival.name.toLowerCase().includes(search.toLowerCase()) ||
        festival.country.toLowerCase().includes(search.toLowerCase()) ||
        festival.tradition.toLowerCase().includes(search.toLowerCase()) ||
        festival.description.toLowerCase().includes(search.toLowerCase());

      const matchesRegion =
        selectedRegion === 'All Regions' ||
        festival.region === selectedRegion;

      return matchesSearch && matchesRegion;
    }
  );

  // Festivals for the selected country.
  const countryFestivals = allFestivalRecords.filter(
    (festival) =>
      festival.country
        .split(' and ')
        .map((country) => country.trim())
        .includes(selectedCountry)
  );

  // Festivals for the selected Indian state.
  const stateFestivals = allFestivalRecords.filter(
    (festival) =>
      festival.country === 'India' &&
      festival.state === selectedIndiaState
  );

  // Festivals for the selected Indian community.
  const communityFestivals = allFestivalRecords.filter(
    (festival) =>
      festival.country === 'India' &&
      festival.state === selectedIndiaState &&
      festival.community === selectedIndiaCommunity
  );

  // Scroll to the explorer.
  const scrollToExplorer = () => {
    document.getElementById('country-explorer')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  // ==========================================
  // DISCOVER PAGE
  // ==========================================

  return (
   <main className="festivals-page">
  <div className="festivals-global-nav">
    <PageNavigation activePage="festivals" />
  </div>

  {/* HEADER */}
  <header className="festivals-header">
        <div className="festivals-brand">
          TIMEVERSE <span>FESTIVALS</span>
        </div>

        <nav className="festivals-navigation">
          <button
            type="button"
            className={activeSection === 'discover' ? 'active' : ''}
            onClick={() => setActiveSection('discover')}
          >
            Discover
          </button>

          <button
            type="button"
            className={activeSection === 'explore' ? 'active' : ''}
            onClick={() => setActiveSection('explore')}
          >
            Explore
          </button>

          <button
            type="button"
            className={activeSection === 'organise' ? 'active' : ''}
            onClick={() => setActiveSection('organise')}
          >
            Organise
          </button>
        </nav>
      </header>

      {/* DISCOVER */}

      {activeSection === 'discover' && (
        <>
          <section className="festivals-hero">

            <p className="festivals-eyebrow">
              CELEBRATIONS CONNECT US
            </p>

            <h1>
              Discover the world's festivals and traditions.
            </h1>

            <p className="festivals-description">
              From local traditions to global celebrations,
              discover the festivals that bring humanity together.
            </p>

            <form
              className="festival-search"
              onSubmit={(event) => {
                event.preventDefault();
                scrollToExplorer();
              }}
            >
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search festivals, countries or traditions..."
              />

              <button type="submit">
                Search →
              </button>
            </form>

          </section>

          {/* UPCOMING FESTIVALS */}

          <section className="festivals-section">

            <div className="festivals-section-heading">
              <div>
                <p className="festivals-eyebrow">
                  MARK YOUR CALENDAR
                </p>

                <h2>Upcoming Festivals</h2>

                <p>
                  Find celebrations coming up around the world.
                </p>
              </div>
            </div>

            <div className="festival-empty-state">
              <span>🗓️</span>

              <h3>Your festival calendar starts here.</h3>

              <p>
                We're preparing a verified global festival calendar
                with dates, regional variations and local traditions.
              </p>
            </div>

          </section>

{/* WORLD FESTIVAL SHOWCASE */}

{!selectedContinent && (
  <div className="world-festival-showcase">
    <div className="festivals-section-heading">
      <div>
        <p className="festivals-eyebrow">
          CELEBRATIONS ACROSS THE GLOBE
        </p>
        <h2>Popular Festivals Around the World</h2>
        <p>
          Discover some of the world's most famous festivals,
          their cultures and the traditions behind them.
        </p>
      </div>
    </div>

    <div className="festival-grid">
      {popularWorldFestivals.map((festival) => (
        <article
          className="festival-card"
          key={`${festival.name}-${festival.country}`}
        >
          <div className="festival-card-icon">
            {festival.emoji}
          </div>

          <div className="festival-card-content">
            <span>{festival.tradition}</span>

            <h3>{festival.name}</h3>

            <p className="festival-country">
              {festival.country}
            </p>

            <p>{festival.description}</p>

            <button
              type="button"
              onClick={() => {
                setSelectedContinent(festival.region);
                handleCountrySelect(
                  festival.country === 'China and other countries'
                    ? 'China'
                    : festival.country
                );
                scrollToExplorer();
              }}
            >
              Explore festival →
            </button>
          </div>
        </article>
      ))}
    </div>
  </div>
)}



          {/* GEOGRAPHICAL EXPLORER */}

          <section
            className="festivals-section country-explorer"
            id="country-explorer"
          >

            <div className="festivals-section-heading">
              <div>
                <p className="festivals-eyebrow">
                  EXPLORE THE WORLD
                </p>

                <h2>Discover by Region</h2>

                <p>
                  Choose a continent to explore its countries
                  and celebrations.
                </p>
              </div>
            </div>

{/* CONTINENTS */}


{/* CONTINENTS */}

<div className="explorer-grid">
  {regions
    .filter((region) => region !== 'All Regions')
    .map((continent) => (
      <button
        type="button"
        key={continent}
        className={`explorer-tile ${
          selectedContinent === continent ? 'selected' : ''
        }`}
        onClick={() => handleContinentSelect(continent)}

    
      >
        <strong>{continent}</strong>

        <span>
          Explore countries and festivals ↓
        </span>
      </button>
    ))}
</div>

{/* COUNTRY SELECTION */}


{/* COUNTRY SELECTION */}

{selectedContinent && (
  <div className="explorer-results">

    <div className="explorer-breadcrumb">
      <button
        type="button"
        onClick={resetExplorer}
      >
        World
      </button>

      <span className="breadcrumb-separator">/</span>

      <span className="breadcrumb-current">
        {selectedContinent}
      </span>

      {selectedCountry && (
        <>
          <span className="breadcrumb-separator">/</span>
          <span className="breadcrumb-current">
            {selectedCountry}
          </span>
        </>
      )}
    </div>

    <h2>Explore countries in {selectedContinent}</h2>

    <p>
      Select a country to discover its celebrations
      and cultural traditions.
    </p>

    <div className="explorer-grid">
      {getCountriesForContinent(selectedContinent).map(
        (country) => (
          <button
            type="button"
            key={country}
            className={`explorer-tile ${
              selectedCountry === country ? 'selected' : ''
            }`}
            onClick={() => handleCountrySelect(country)}
          >
            <strong>{country}</strong>

            <span>
              {selectedCountry === country
                ? 'Selected country ✓'
                : 'Explore festivals ↓'}
            </span>
          </button>
        )
      )}
    </div>

  </div>
)}



            {/* INDIA REGION SELECTION */}

            {selectedCountry === 'India' && (
              <div className="explorer-results">

                <div className="explorer-breadcrumb">
                  <button
                    type="button"
                    onClick={resetExplorer}
                  >
                    World
                  </button>

                  {' / '}

                  <button
                    type="button"
                    onClick={() => setSelectedCountry(null)}
                  >
                    {selectedContinent}
                  </button>

                  {' / '}

                  <strong>India</strong>
                </div>

                <h2>Explore India's regions</h2>

                <p>
                  Choose a region to discover its states,
                  communities and festivals.
                </p>

                <div className="explorer-grid">

                  {Object.keys(indiaRegions).map((region) => (
                    <button
                      type="button"
                      key={region}
                      className={`explorer-tile ${
                        selectedIndiaRegion === region ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedIndiaRegion(region);
                        setSelectedIndiaState(null);
                        setSelectedIndiaCommunity(null);
                      }}
                    >
                      <strong>{region}</strong>

                      <span>
                        Explore states ↓
                      </span>
                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* INDIA STATE SELECTION */}

            {selectedIndiaRegion && selectedCountry === 'India' && (
              <div className="explorer-results">

                <div className="explorer-breadcrumb">
                  India / {selectedIndiaRegion}
                </div>

                <h2>States in {selectedIndiaRegion}</h2>

                <div className="explorer-grid">

                  {indiaRegions[selectedIndiaRegion].map((state) => (
                    <button
                      type="button"
                      key={state}
                      className={`explorer-tile ${
                        selectedIndiaState === state ? 'selected' : ''
                      }`}
                      onClick={() => {
                        setSelectedIndiaState(state);
                        setSelectedIndiaCommunity(null);
                      }}
                    >
                      <strong>{state}</strong>

                      <span>
                        Explore communities ↓
                      </span>
                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* INDIA COMMUNITY SELECTION */}

            {selectedIndiaState && selectedCountry === 'India' && (
              <div className="explorer-results">

                <div className="explorer-breadcrumb">
                  India / {selectedIndiaRegion} / {selectedIndiaState}
                </div>

                <h2>Communities and traditions</h2>

                <p>
                  Explore the cultural communities and traditions
                  associated with {selectedIndiaState}.
                </p>

                <div className="explorer-grid">

                  {[
                    ...new Set(
                      indianFestivals
                        .filter((festival) => festival.state === selectedIndiaState)
                        .map((festival) => festival.community)
                    ),
                  ].map((community) => (
                    <button
                      type="button"
                      key={community}
                      className={`explorer-tile ${
                        selectedIndiaCommunity === community ? 'selected' : ''
                      }`}
                      onClick={() => setSelectedIndiaCommunity(community)}
                    >
                      <strong>{community}</strong>

                      <span>
                        Explore festivals ↓
                      </span>
                    </button>
                  ))}

                </div>

              </div>
            )}

            {/* INDIAN FESTIVAL RESULTS */}

            {selectedIndiaCommunity && selectedCountry === 'India' && (
              <div className="explorer-results">

                <div className="explorer-breadcrumb">
                  India / {selectedIndiaRegion} / {selectedIndiaState} / {selectedIndiaCommunity}
                </div>

                <h2>Festivals and celebrations</h2>

                <div className="festival-grid">

                  {communityFestivals
                    .filter(
                      (festival) =>
                        festival.community === selectedIndiaCommunity
                    )
                    .map((festival) => (
                      <article
                        className="festival-card"
                        key={`${festival.name}-${festival.state}`}
                      >
                        <div className="festival-card-icon">
                          {festival.emoji}
                        </div>

                        <div className="festival-card-content">
                          <span>{festival.tradition}</span>

                          <h3>{festival.name}</h3>

                          <p className="festival-country">
                            {festival.state}, India
                          </p>

                          <button
                            type="button"
                            onClick={() => setActiveSection('explore')}
                          >
                            Explore tradition →
                          </button>
                        </div>
                      </article>
                    ))}

                </div>

              </div>
            )}

            {/* OTHER COUNTRY FESTIVALS */}

            {selectedCountry && selectedCountry !== 'India' && (
              <div className="explorer-results">

                <div className="explorer-breadcrumb">
                  {selectedContinent} / {selectedCountry}
                </div>

                <h2>Festivals and celebrations in {selectedCountry}</h2>

                {countryFestivals.length > 0 ? (

                  <div className="festival-grid">

                    {countryFestivals.map((festival) => (
                      <article
                        className="festival-card"
                        key={`${festival.name}-${festival.country}`}
                      >
                        <div className="festival-card-icon">
                          {festival.emoji}
                        </div>

                        <div className="festival-card-content">
                          <span>{festival.region}</span>

                          <h3>{festival.name}</h3>

                          <p className="festival-country">
                            {selectedCountry}
                          </p>

                          <p>{festival.description}</p>

                          <button
                            type="button"
                            onClick={() => setActiveSection('explore')}
                          >
                            Explore tradition →
                          </button>
                        </div>
                      </article>
                    ))}

                  </div>

                ) : (

                  <div className="festival-empty-state">
                    <h3>We're building this country's festival collection.</h3>

                    <p>
                      More verified celebrations and local traditions
                      will be added soon.
                    </p>
                  </div>

                )}

              </div>
            )}

          </section>

          {/* SEARCH RESULTS */}

          {search.trim() !== '' && (
            <section className="festivals-section">

              <div className="festivals-section-heading">
                <div>
                  <p className="festivals-eyebrow">
                    SEARCH RESULTS
                  </p>

                  <h2>Festivals matching "{search}"</h2>
                </div>
              </div>

              {filteredFestivals.length > 0 ? (

                <div className="festival-grid">

                  {filteredFestivals.map((festival) => (
                    <article
                      className="festival-card"
                      key={`${festival.name}-${festival.country}`}
                    >
                      <div className="festival-card-icon">
                        {festival.emoji}
                      </div>

                      <div className="festival-card-content">
                        <span>{festival.tradition}</span>

                        <h3>{festival.name}</h3>

                        <p className="festival-country">
                          {festival.country}
                        </p>

                        <p>{festival.description}</p>
                      </div>
                    </article>
                  ))}

                </div>

              ) : (

                <div className="festival-empty-state">
                  <h3>No matching festivals found.</h3>

                  <p>
                    Try another festival, country or tradition.
                  </p>

                  <button
                    type="button"
                    onClick={() => setSearch('')}
                  >
                    Clear search
                  </button>
                </div>

              )}

            </section>
          )}

        </>
      )}

      {/* ======================================
          EXPLORE PAGE
      ====================================== */}

      {activeSection === 'explore' && (
        <section className="festivals-placeholder">

          <p className="festivals-eyebrow">
            HISTORY · CULTURE · TRADITIONS
          </p>

          <h1>
            Explore the stories behind festivals.
          </h1>

          <p>
            Discover their origins, cultural significance,
            regional differences and how celebrations have
            evolved over time.
          </p>

          <p>
            Detailed festival history pages are coming next.
          </p>

          <button
            type="button"
            onClick={() => setActiveSection('discover')}
          >
            ← Back to Discover
          </button>

        </section>
      )}

      {/* ======================================
          ORGANISE PAGE
      ====================================== */}

      {activeSection === 'organise' && (
        <section className="organise-workspace">

          <div className="organise-intro">

            <p className="festivals-eyebrow">
              BRING YOUR COMMUNITY TOGETHER
            </p>

            <h1>Make it happen.</h1>

            <p>
              Create your festival event, add the essential
              details and prepare it for your community.
              You can review everything before publishing.
            </p>

          </div>

          <div className="organise-layout">

            {/* EVENT CREATION FORM */}

            <form
              className="organise-form"
              onSubmit={createFestivalEvent}
            >

              <div className="organise-form-heading">

                <span className="organise-step">01</span>

                <div>
                  <h2>Create an event</h2>
                  <p>Start with the basic information.</p>
                </div>

              </div>

              <label className="organise-field">
                <span>Event name *</span>

                <input
                  name="name"
                  value={eventForm.name}
                  onChange={updateEventForm}
                  placeholder="e.g. Saraswati Puja 2027"
                  required
                  maxLength={100}
                />
              </label>

              <label className="organise-field">
                <span>Event type *</span>

                <select
                  name="category"
                  value={eventForm.category}
                  onChange={updateEventForm}
                  required
                >
                  <option>Religious / Cultural Festival</option>
                  <option>Community Celebration</option>
                  <option>Food Festival</option>
                  <option>Music / Arts Festival</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="organise-field">
                <span>Description</span>

                <textarea
                  name="description"
                  value={eventForm.description}
                  onChange={updateEventForm}
                  placeholder="Tell visitors what the celebration is about..."
                  rows="4"
                  maxLength={1000}
                />
              </label>

              <div className="organise-form-row">

                <label className="organise-field">
                  <span>Start date *</span>

                  <input
                    type="date"
                    name="startDate"
                    value={eventForm.startDate}
                    onChange={updateEventForm}
                    required
                  />
                </label>

                <label className="organise-field">
                  <span>End date *</span>

                  <input
                    type="date"
                    name="endDate"
                    value={eventForm.endDate}
                    onChange={updateEventForm}
                    min={eventForm.startDate || undefined}
                    required
                  />
                </label>

              </div>

              <div className="organise-section-label">
                LOCATION
              </div>

              <label className="organise-field">
                <span>Venue name *</span>

                <input
                  name="venue"
                  value={eventForm.venue}
                  onChange={updateEventForm}
                  placeholder="e.g. Community Hall"
                  required
                  maxLength={120}
                />
              </label>

              <label className="organise-field">
                <span>Full address *</span>

                <textarea
                  name="address"
                  value={eventForm.address}
                  onChange={updateEventForm}
                  placeholder="Street, area, city, state and PIN code"
                  rows="3"
                  required
                  maxLength={300}
                />
              </label>

              <div className="organise-section-label">
                ORGANISER CONTACT
              </div>

              <label className="organise-field">
                <span>Organiser name *</span>

                <input
                  name="organiserName"
                  value={eventForm.organiserName}
                  onChange={updateEventForm}
                  placeholder="Person visitors can contact"
                  required
                  maxLength={100}
                />
              </label>

              <label className="organise-field">
                <span>Contact number *</span>

                <input
                  type="tel"
                  name="organiserPhone"
                  value={eventForm.organiserPhone}
                  onChange={updateEventForm}
                  placeholder="Mobile number"
                  required
                  maxLength={20}
                />
              </label>

              {eventMessage && (
                <p className="organise-message" role="status">
                  {eventMessage}
                </p>
              )}

              <div className="organise-form-actions">

                <button
                  type="button"
                  className="organise-secondary-button"
                  onClick={() => setPreviewEvent(true)}
                >
                  Preview details
                </button>

                <button
                  type="submit"
                  className="organise-primary-button"
                >
                  Save as draft <span>→</span>
                </button>

              </div>

              <p className="organise-note">
                Drafts are saved only in this browser on this device.
                They are not yet shared with other organisers or visitors.
              </p>

            </form>

            {/* INFORMATION PANEL */}

            <aside className="organise-side-panel">

              <div className="organise-side-icon">✦</div>

              <p className="organise-side-kicker">
                YOUR EVENT WORKSPACE
              </p>

              <h2>
                One place to bring it all together.
              </h2>

              <p>
                We're building towards a shared space for schedules,
                volunteers, meal bookings, suppliers and community updates.
              </p>

              <div className="organise-feature-list">

                <div>
                  <span>01</span>
                  <p>
                    <strong>Event details</strong>
                    <small>Dates, venue and information</small>
                  </p>
                </div>

                <div>
                  <span>02</span>
                  <p>
                    <strong>Meal bookings</strong>
                    <small>Reservations and plate counts</small>
                  </p>
                </div>

                <div>
                  <span>03</span>
                  <p>
                    <strong>Team coordination</strong>
                    <small>Roles, tasks and permissions</small>
                  </p>
                </div>

                <div>
                  <span>04</span>
                  <p>
                    <strong>Local services</strong>
                    <small>Find the people and places you need</small>
                  </p>
                </div>

              </div>

            </aside>

          </div>

          {/* EVENT PREVIEW */}

          {previewEvent && (
            <div
              className="organise-preview"
              role="dialog"
              aria-modal="true"
              aria-labelledby="organise-preview-title"
            >

              <div className="organise-preview-card">

                <button
                  type="button"
                  className="organise-preview-close"
                  onClick={() => setPreviewEvent(false)}
                  aria-label="Close preview"
                >
                  ×
                </button>

                <p className="festivals-eyebrow">
                  EVENT PREVIEW
                </p>

                <h2 id="organise-preview-title">
                  {eventForm.name || 'Your festival name'}
                </h2>

                <p>
                  {eventForm.description ||
                    'Your event description will appear here.'}
                </p>

                <div className="organise-preview-details">

                  <p>
                    <strong>Type</strong>
                    <span>{eventForm.category}</span>
                  </p>

                  <p>
                    <strong>Dates</strong>
                    <span>
                      {eventForm.startDate || 'Start date'}
                      {' — '}
                      {eventForm.endDate || 'End date'}
                    </span>
                  </p>

                  <p>
                    <strong>Venue</strong>
                    <span>
                      {eventForm.venue || 'Venue name'}
                      {eventForm.address
                        ? `, ${eventForm.address}`
                        : ''}
                    </span>
                  </p>

                  <p>
                    <strong>Organiser</strong>
                    <span>
                      {eventForm.organiserName || 'Organiser name'}
                      {' · '}
                      {eventForm.organiserPhone || 'Contact number'}
                    </span>
                  </p>

                </div>

                <p className="organise-note">
                  This is a preview only. Saving the form creates
                  a draft; it does not publish the event online.
                </p>

              </div>

            </div>
          )}

          {/* SAVED EVENT DRAFTS */}

          <div className="organise-saved-events">

            <div className="organise-saved-heading">

              <div>
                <p className="festivals-eyebrow">YOUR WORK</p>
                <h2>Saved event drafts</h2>
              </div>

              <span>
                {createdEvents.length}
                {' '}
                {createdEvents.length === 1 ? 'event' : 'events'}
              </span>

            </div>

            {createdEvents.length === 0 ? (

              <div className="organise-empty">
                <span>▧</span>
                <h3>No events created yet</h3>
                <p>
                  Your saved event drafts will appear here.
                </p>
              </div>

            ) : (

              <div className="organise-event-list">

                {createdEvents.map((item) => (

                  <article
                    className="organise-event-card"
                    key={item.id}
                  >

                    <div className="organise-event-card-top">
                      <span>{item.category}</span>

                      <span
                        className={`organise-status ${item.status.toLowerCase()}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <h3>{item.name}</h3>

                    <p>
                      {item.startDate} — {item.endDate}
                    </p>

                    <p>
                      {item.venue}, {item.address}
                    </p>

                    <small>
                      Reference: {item.id}
                    </small>

                    <div className="organise-event-actions">

                      {item.status === 'Draft' && (
                        <button
                          type="button"
                          onClick={() =>
                            changeEventStatus(item.id, 'Ready')
                          }
                        >
                          Mark as ready
                        </button>
                      )}

                      {item.status === 'Ready' && (
                        <button
                          type="button"
                          onClick={() =>
                            changeEventStatus(item.id, 'Draft')
                          }
                        >
                          Move to draft
                        </button>
                      )}

                    </div>

                  </article>

                ))}

              </div>

            )}

          </div>

        </section>
      )}

      {/* ======================================
          FOOTER
      ====================================== */}

      <footer className="festivals-footer">

        TIMEVERSE FESTIVALS

        <p>
          Discover celebrations. Explore traditions. Connect cultures.
        </p>

      </footer>

    </main>
  );
}

export default Festivals;
