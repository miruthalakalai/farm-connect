/**
 * Global Hierarchical Location Dataset
 * Hierarchy: Country -> State / Province -> District / Area
 * Easily extensible: add any country key with states and district arrays.
 */
(function (global) {
  const FarmConnect = (global.FarmConnect = global.FarmConnect || {});

  const LOCATION_TREE = {
    India: {
      'Tamil Nadu': ['Madurai', 'Chennai', 'Coimbatore', 'Salem', 'Thanjavur', 'Tiruchirappalli', 'Erode'],
      'Maharashtra': ['Pune', 'Nashik', 'Nagpur', 'Mumbai', 'Kolhapur', 'Satara'],
      'Karnataka': ['Bengaluru', 'Mysuru', 'Belagavi', 'Hubballi', 'Mangaluru'],
      'Telangana': ['Hyderabad', 'Warangal', 'Nizamabad', 'Karimnagar'],
      'Andhra Pradesh': ['Vijayawada', 'Guntur', 'Visakhapatnam', 'Tirupati'],
      'Punjab': ['Ludhiana', 'Amritsar', 'Jalandhar', 'Patiala'],
      'West Bengal': ['Kolkata', 'Hooghly', 'Bardhaman', 'Siliguri'],
      'Kerala': ['Kochi', 'Thrissur', 'Palakkad', 'Kozhikode']
    },
    'United States': {
      'California': ['Fresno', 'Salinas', 'Sacramento', 'Bakersfield', 'Napa Valley'],
      'Texas': ['Austin', 'Lubbock', 'McAllen', 'San Antonio'],
      'Iowa': ['Des Moines', 'Cedar Rapids', 'Ames', 'Davenport'],
      'New York': ['Finger Lakes', 'Hudson Valley', 'Buffalo', 'Albany'],
      'Florida': ['Plant City', 'Orlando', 'Homestead', 'Tampa']
    },
    Australia: {
      'New South Wales': ['Riverina', 'Hunter Valley', 'Orange', 'Sydney'],
      'Victoria': ['Goulburn Valley', 'Mildura', 'Yarra Valley', 'Melbourne'],
      'Queensland': ['Lockyer Valley', 'Bundaberg', 'Toowoomba', 'Brisbane'],
      'South Australia': ['Barossa Valley', 'Riverland', 'Adelaide']
    },
    'United Kingdom': {
      'England': ['Kent', 'Lincolnshire', 'Cambridgeshire', 'Yorkshire', 'London'],
      'Scotland': ['Perthshire', 'Fife', 'Aberdeenshire', 'Edinburgh'],
      'Wales': ['Pembrokeshire', 'Carmarthenshire', 'Cardiff'],
      'Northern Ireland': ['Armagh', 'Antrim', 'Belfast']
    }
  };

  FarmConnect.LocationData = {
    getCountries: function () {
      return Object.keys(LOCATION_TREE);
    },
    getStates: function (country) {
      if (!country || !LOCATION_TREE[country]) return [];
      return Object.keys(LOCATION_TREE[country]);
    },
    getDistricts: function (country, state) {
      if (!country || !state || !LOCATION_TREE[country] || !LOCATION_TREE[country][state]) return [];
      return LOCATION_TREE[country][state].slice();
    },
    formatLocation: function (loc) {
      if (!loc) return '';
      return [loc.village, loc.district, loc.state, loc.country].filter(Boolean).join(', ');
    },
    formatShortLocation: function (loc) {
      if (!loc) return '';
      return [loc.district, loc.state].filter(Boolean).join(', ');
    }
  };
})(window);
