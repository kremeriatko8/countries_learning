// =====================================================================
// countries.js — all the country data for the quiz
// =====================================================================
//
// This file only holds DATA (no logic). It creates two global variables
// that the other JavaScript files can read:
//
//   REGIONS   — the list of regions the player can choose in the menu
//   COUNTRIES — one object per country
//
// Each country object has these fields:
//   name          — the country's common English name
//   capital       — the main capital city
//   otherCapitals — (only some countries) other capital cities, e.g. South
//                   Africa has three. The answer buttons use "capital";
//                   the others are shown in the feedback so you learn them.
//   continent     — exactly ONE of the names in REGIONS
//   code          — the ISO 3166-1 alpha-2 code in lowercase, e.g. "fr".
//                   We use it to find the flag image: assets/flags/fr.png
//
// Region rules we chose:
//   - Every country belongs to exactly one region.
//   - We mostly follow the United Nations "geoscheme".
//   - Russia is in Asia (most of its land is in Asia).
//   - Turkey, Kazakhstan, Georgia, Armenia, Azerbaijan and Cyprus are in Asia.
//   - Central America and the Caribbean are part of North America.
//
// Why "const COUNTRIES = [...]" instead of a .json file?
//   Browsers don't let a page use fetch() to load files when you open it
//   directly from your computer (a file:// address). A normal <script>
//   tag DOES work, so we save the data as JavaScript.
// =====================================================================

const REGIONS = [
  "Europe",
  "Asia",
  "Africa",
  "North America",
  "South America",
  "Oceania"
];

const COUNTRIES = [
  // ------------------------------ EUROPE ------------------------------
  { name: "Albania", capital: "Tirana", continent: "Europe", code: "al" },
  { name: "Andorra", capital: "Andorra la Vella", continent: "Europe", code: "ad" },
  { name: "Austria", capital: "Vienna", continent: "Europe", code: "at" },
  { name: "Belarus", capital: "Minsk", continent: "Europe", code: "by" },
  { name: "Belgium", capital: "Brussels", continent: "Europe", code: "be" },
  { name: "Bosnia and Herzegovina", capital: "Sarajevo", continent: "Europe", code: "ba" },
  { name: "Bulgaria", capital: "Sofia", continent: "Europe", code: "bg" },
  { name: "Croatia", capital: "Zagreb", continent: "Europe", code: "hr" },
  { name: "Czechia", capital: "Prague", continent: "Europe", code: "cz" },
  { name: "Denmark", capital: "Copenhagen", continent: "Europe", code: "dk" },
  { name: "Estonia", capital: "Tallinn", continent: "Europe", code: "ee" },
  { name: "Finland", capital: "Helsinki", continent: "Europe", code: "fi" },
  { name: "France", capital: "Paris", continent: "Europe", code: "fr" },
  { name: "Germany", capital: "Berlin", continent: "Europe", code: "de" },
  { name: "Greece", capital: "Athens", continent: "Europe", code: "gr" },
  { name: "Hungary", capital: "Budapest", continent: "Europe", code: "hu" },
  { name: "Iceland", capital: "Reykjavík", continent: "Europe", code: "is" },
  { name: "Ireland", capital: "Dublin", continent: "Europe", code: "ie" },
  { name: "Italy", capital: "Rome", continent: "Europe", code: "it" },
  // Kosovo has no official ISO code yet; "xk" is the code most sites use.
  { name: "Kosovo", capital: "Pristina", continent: "Europe", code: "xk" },
  { name: "Latvia", capital: "Riga", continent: "Europe", code: "lv" },
  { name: "Liechtenstein", capital: "Vaduz", continent: "Europe", code: "li" },
  { name: "Lithuania", capital: "Vilnius", continent: "Europe", code: "lt" },
  { name: "Luxembourg", capital: "Luxembourg", continent: "Europe", code: "lu" },
  { name: "Malta", capital: "Valletta", continent: "Europe", code: "mt" },
  { name: "Moldova", capital: "Chișinău", continent: "Europe", code: "md" },
  { name: "Monaco", capital: "Monaco", continent: "Europe", code: "mc" },
  { name: "Montenegro", capital: "Podgorica", continent: "Europe", code: "me" },
  // Amsterdam is the official capital, but the government sits in The Hague.
  { name: "Netherlands", capital: "Amsterdam", otherCapitals: ["The Hague"], continent: "Europe", code: "nl" },
  { name: "North Macedonia", capital: "Skopje", continent: "Europe", code: "mk" },
  { name: "Norway", capital: "Oslo", continent: "Europe", code: "no" },
  { name: "Poland", capital: "Warsaw", continent: "Europe", code: "pl" },
  { name: "Portugal", capital: "Lisbon", continent: "Europe", code: "pt" },
  { name: "Romania", capital: "Bucharest", continent: "Europe", code: "ro" },
  { name: "San Marino", capital: "San Marino", continent: "Europe", code: "sm" },
  { name: "Serbia", capital: "Belgrade", continent: "Europe", code: "rs" },
  { name: "Slovakia", capital: "Bratislava", continent: "Europe", code: "sk" },
  { name: "Slovenia", capital: "Ljubljana", continent: "Europe", code: "si" },
  { name: "Spain", capital: "Madrid", continent: "Europe", code: "es" },
  { name: "Sweden", capital: "Stockholm", continent: "Europe", code: "se" },
  { name: "Switzerland", capital: "Bern", continent: "Europe", code: "ch" },
  { name: "Ukraine", capital: "Kyiv", continent: "Europe", code: "ua" },
  { name: "United Kingdom", capital: "London", continent: "Europe", code: "gb" },
  { name: "Vatican City", capital: "Vatican City", continent: "Europe", code: "va" },

  // ------------------------------- ASIA -------------------------------
  { name: "Afghanistan", capital: "Kabul", continent: "Asia", code: "af" },
  { name: "Armenia", capital: "Yerevan", continent: "Asia", code: "am" },
  { name: "Azerbaijan", capital: "Baku", continent: "Asia", code: "az" },
  { name: "Bahrain", capital: "Manama", continent: "Asia", code: "bh" },
  { name: "Bangladesh", capital: "Dhaka", continent: "Asia", code: "bd" },
  { name: "Bhutan", capital: "Thimphu", continent: "Asia", code: "bt" },
  { name: "Brunei", capital: "Bandar Seri Begawan", continent: "Asia", code: "bn" },
  { name: "Cambodia", capital: "Phnom Penh", continent: "Asia", code: "kh" },
  { name: "China", capital: "Beijing", continent: "Asia", code: "cn" },
  { name: "Cyprus", capital: "Nicosia", continent: "Asia", code: "cy" },
  { name: "Georgia", capital: "Tbilisi", continent: "Asia", code: "ge" },
  { name: "India", capital: "New Delhi", continent: "Asia", code: "in" },
  { name: "Indonesia", capital: "Jakarta", continent: "Asia", code: "id" },
  { name: "Iran", capital: "Tehran", continent: "Asia", code: "ir" },
  { name: "Iraq", capital: "Baghdad", continent: "Asia", code: "iq" },
  // Israel names Jerusalem as its capital; many countries keep their
  // embassies in Tel Aviv. We use the capital Israel itself declares.
  { name: "Israel", capital: "Jerusalem", continent: "Asia", code: "il" },
  { name: "Japan", capital: "Tokyo", continent: "Asia", code: "jp" },
  { name: "Jordan", capital: "Amman", continent: "Asia", code: "jo" },
  { name: "Kazakhstan", capital: "Astana", continent: "Asia", code: "kz" },
  { name: "Kuwait", capital: "Kuwait City", continent: "Asia", code: "kw" },
  { name: "Kyrgyzstan", capital: "Bishkek", continent: "Asia", code: "kg" },
  { name: "Laos", capital: "Vientiane", continent: "Asia", code: "la" },
  { name: "Lebanon", capital: "Beirut", continent: "Asia", code: "lb" },
  // Kuala Lumpur is the official capital; many ministries are in Putrajaya.
  { name: "Malaysia", capital: "Kuala Lumpur", otherCapitals: ["Putrajaya"], continent: "Asia", code: "my" },
  { name: "Maldives", capital: "Malé", continent: "Asia", code: "mv" },
  { name: "Mongolia", capital: "Ulaanbaatar", continent: "Asia", code: "mn" },
  { name: "Myanmar", capital: "Naypyidaw", continent: "Asia", code: "mm" },
  { name: "Nepal", capital: "Kathmandu", continent: "Asia", code: "np" },
  { name: "North Korea", capital: "Pyongyang", continent: "Asia", code: "kp" },
  { name: "Oman", capital: "Muscat", continent: "Asia", code: "om" },
  { name: "Pakistan", capital: "Islamabad", continent: "Asia", code: "pk" },
  // Palestine claims East Jerusalem as its capital; its government works
  // from Ramallah. We use Ramallah and also accept East Jerusalem.
  { name: "Palestine", capital: "Ramallah", otherCapitals: ["East Jerusalem"], continent: "Asia", code: "ps" },
  { name: "Philippines", capital: "Manila", continent: "Asia", code: "ph" },
  { name: "Qatar", capital: "Doha", continent: "Asia", code: "qa" },
  { name: "Russia", capital: "Moscow", continent: "Asia", code: "ru" },
  { name: "Saudi Arabia", capital: "Riyadh", continent: "Asia", code: "sa" },
  { name: "Singapore", capital: "Singapore", continent: "Asia", code: "sg" },
  { name: "South Korea", capital: "Seoul", continent: "Asia", code: "kr" },
  // Sri Lanka's official capital has a long name; Colombo is the biggest city.
  { name: "Sri Lanka", capital: "Sri Jayawardenepura Kotte", otherCapitals: ["Colombo"], continent: "Asia", code: "lk" },
  { name: "Syria", capital: "Damascus", continent: "Asia", code: "sy" },
  { name: "Taiwan", capital: "Taipei", continent: "Asia", code: "tw" },
  { name: "Tajikistan", capital: "Dushanbe", continent: "Asia", code: "tj" },
  { name: "Thailand", capital: "Bangkok", continent: "Asia", code: "th" },
  { name: "Timor-Leste", capital: "Dili", continent: "Asia", code: "tl" },
  { name: "Turkey", capital: "Ankara", continent: "Asia", code: "tr" },
  { name: "Turkmenistan", capital: "Ashgabat", continent: "Asia", code: "tm" },
  { name: "United Arab Emirates", capital: "Abu Dhabi", continent: "Asia", code: "ae" },
  { name: "Uzbekistan", capital: "Tashkent", continent: "Asia", code: "uz" },
  { name: "Vietnam", capital: "Hanoi", continent: "Asia", code: "vn" },
  { name: "Yemen", capital: "Sana'a", continent: "Asia", code: "ye" },

  // ------------------------------ AFRICA ------------------------------
  { name: "Algeria", capital: "Algiers", continent: "Africa", code: "dz" },
  { name: "Angola", capital: "Luanda", continent: "Africa", code: "ao" },
  { name: "Benin", capital: "Porto-Novo", otherCapitals: ["Cotonou"], continent: "Africa", code: "bj" },
  { name: "Botswana", capital: "Gaborone", continent: "Africa", code: "bw" },
  { name: "Burkina Faso", capital: "Ouagadougou", continent: "Africa", code: "bf" },
  { name: "Burundi", capital: "Gitega", continent: "Africa", code: "bi" },
  { name: "Cabo Verde", capital: "Praia", continent: "Africa", code: "cv" },
  { name: "Cameroon", capital: "Yaoundé", continent: "Africa", code: "cm" },
  { name: "Central African Republic", capital: "Bangui", continent: "Africa", code: "cf" },
  { name: "Chad", capital: "N'Djamena", continent: "Africa", code: "td" },
  { name: "Comoros", capital: "Moroni", continent: "Africa", code: "km" },
  { name: "DR Congo", capital: "Kinshasa", continent: "Africa", code: "cd" },
  { name: "Republic of the Congo", capital: "Brazzaville", continent: "Africa", code: "cg" },
  { name: "Djibouti", capital: "Djibouti", continent: "Africa", code: "dj" },
  { name: "Egypt", capital: "Cairo", continent: "Africa", code: "eg" },
  { name: "Equatorial Guinea", capital: "Malabo", continent: "Africa", code: "gq" },
  { name: "Eritrea", capital: "Asmara", continent: "Africa", code: "er" },
  { name: "Eswatini", capital: "Mbabane", otherCapitals: ["Lobamba"], continent: "Africa", code: "sz" },
  { name: "Ethiopia", capital: "Addis Ababa", continent: "Africa", code: "et" },
  { name: "Gabon", capital: "Libreville", continent: "Africa", code: "ga" },
  { name: "Gambia", capital: "Banjul", continent: "Africa", code: "gm" },
  { name: "Ghana", capital: "Accra", continent: "Africa", code: "gh" },
  { name: "Guinea", capital: "Conakry", continent: "Africa", code: "gn" },
  { name: "Guinea-Bissau", capital: "Bissau", continent: "Africa", code: "gw" },
  { name: "Ivory Coast", capital: "Yamoussoukro", otherCapitals: ["Abidjan"], continent: "Africa", code: "ci" },
  { name: "Kenya", capital: "Nairobi", continent: "Africa", code: "ke" },
  { name: "Lesotho", capital: "Maseru", continent: "Africa", code: "ls" },
  { name: "Liberia", capital: "Monrovia", continent: "Africa", code: "lr" },
  { name: "Libya", capital: "Tripoli", continent: "Africa", code: "ly" },
  { name: "Madagascar", capital: "Antananarivo", continent: "Africa", code: "mg" },
  { name: "Malawi", capital: "Lilongwe", continent: "Africa", code: "mw" },
  { name: "Mali", capital: "Bamako", continent: "Africa", code: "ml" },
  { name: "Mauritania", capital: "Nouakchott", continent: "Africa", code: "mr" },
  { name: "Mauritius", capital: "Port Louis", continent: "Africa", code: "mu" },
  { name: "Morocco", capital: "Rabat", continent: "Africa", code: "ma" },
  { name: "Mozambique", capital: "Maputo", continent: "Africa", code: "mz" },
  { name: "Namibia", capital: "Windhoek", continent: "Africa", code: "na" },
  { name: "Niger", capital: "Niamey", continent: "Africa", code: "ne" },
  { name: "Nigeria", capital: "Abuja", continent: "Africa", code: "ng" },
  { name: "Rwanda", capital: "Kigali", continent: "Africa", code: "rw" },
  { name: "São Tomé and Príncipe", capital: "São Tomé", continent: "Africa", code: "st" },
  { name: "Senegal", capital: "Dakar", continent: "Africa", code: "sn" },
  { name: "Seychelles", capital: "Victoria", continent: "Africa", code: "sc" },
  { name: "Sierra Leone", capital: "Freetown", continent: "Africa", code: "sl" },
  { name: "Somalia", capital: "Mogadishu", continent: "Africa", code: "so" },
  // South Africa splits its government across three cities.
  { name: "South Africa", capital: "Pretoria", otherCapitals: ["Cape Town", "Bloemfontein"], continent: "Africa", code: "za" },
  { name: "South Sudan", capital: "Juba", continent: "Africa", code: "ss" },
  { name: "Sudan", capital: "Khartoum", continent: "Africa", code: "sd" },
  { name: "Tanzania", capital: "Dodoma", continent: "Africa", code: "tz" },
  { name: "Togo", capital: "Lomé", continent: "Africa", code: "tg" },
  { name: "Tunisia", capital: "Tunis", continent: "Africa", code: "tn" },
  { name: "Uganda", capital: "Kampala", continent: "Africa", code: "ug" },
  { name: "Zambia", capital: "Lusaka", continent: "Africa", code: "zm" },
  { name: "Zimbabwe", capital: "Harare", continent: "Africa", code: "zw" },

  // -------------------------- NORTH AMERICA ---------------------------
  { name: "Antigua and Barbuda", capital: "St. John's", continent: "North America", code: "ag" },
  { name: "Bahamas", capital: "Nassau", continent: "North America", code: "bs" },
  { name: "Barbados", capital: "Bridgetown", continent: "North America", code: "bb" },
  { name: "Belize", capital: "Belmopan", continent: "North America", code: "bz" },
  { name: "Canada", capital: "Ottawa", continent: "North America", code: "ca" },
  { name: "Costa Rica", capital: "San José", continent: "North America", code: "cr" },
  { name: "Cuba", capital: "Havana", continent: "North America", code: "cu" },
  { name: "Dominica", capital: "Roseau", continent: "North America", code: "dm" },
  { name: "Dominican Republic", capital: "Santo Domingo", continent: "North America", code: "do" },
  { name: "El Salvador", capital: "San Salvador", continent: "North America", code: "sv" },
  { name: "Grenada", capital: "St. George's", continent: "North America", code: "gd" },
  { name: "Guatemala", capital: "Guatemala City", continent: "North America", code: "gt" },
  { name: "Haiti", capital: "Port-au-Prince", continent: "North America", code: "ht" },
  { name: "Honduras", capital: "Tegucigalpa", continent: "North America", code: "hn" },
  { name: "Jamaica", capital: "Kingston", continent: "North America", code: "jm" },
  { name: "Mexico", capital: "Mexico City", continent: "North America", code: "mx" },
  { name: "Nicaragua", capital: "Managua", continent: "North America", code: "ni" },
  { name: "Panama", capital: "Panama City", continent: "North America", code: "pa" },
  { name: "Saint Kitts and Nevis", capital: "Basseterre", continent: "North America", code: "kn" },
  { name: "Saint Lucia", capital: "Castries", continent: "North America", code: "lc" },
  { name: "Saint Vincent and the Grenadines", capital: "Kingstown", continent: "North America", code: "vc" },
  { name: "Trinidad and Tobago", capital: "Port of Spain", continent: "North America", code: "tt" },
  { name: "United States", capital: "Washington, D.C.", continent: "North America", code: "us" },

  // -------------------------- SOUTH AMERICA ---------------------------
  { name: "Argentina", capital: "Buenos Aires", continent: "South America", code: "ar" },
  // Sucre is the official capital; the government sits in La Paz.
  { name: "Bolivia", capital: "Sucre", otherCapitals: ["La Paz"], continent: "South America", code: "bo" },
  { name: "Brazil", capital: "Brasília", continent: "South America", code: "br" },
  { name: "Chile", capital: "Santiago", continent: "South America", code: "cl" },
  { name: "Colombia", capital: "Bogotá", continent: "South America", code: "co" },
  { name: "Ecuador", capital: "Quito", continent: "South America", code: "ec" },
  { name: "Guyana", capital: "Georgetown", continent: "South America", code: "gy" },
  { name: "Paraguay", capital: "Asunción", continent: "South America", code: "py" },
  { name: "Peru", capital: "Lima", continent: "South America", code: "pe" },
  { name: "Suriname", capital: "Paramaribo", continent: "South America", code: "sr" },
  { name: "Uruguay", capital: "Montevideo", continent: "South America", code: "uy" },
  { name: "Venezuela", capital: "Caracas", continent: "South America", code: "ve" },

  // ------------------------------ OCEANIA -----------------------------
  { name: "Australia", capital: "Canberra", continent: "Oceania", code: "au" },
  { name: "Fiji", capital: "Suva", continent: "Oceania", code: "fj" },
  { name: "Kiribati", capital: "South Tarawa", continent: "Oceania", code: "ki" },
  { name: "Marshall Islands", capital: "Majuro", continent: "Oceania", code: "mh" },
  { name: "Micronesia", capital: "Palikir", continent: "Oceania", code: "fm" },
  // Nauru has no official capital; Yaren is where the government is.
  { name: "Nauru", capital: "Yaren", continent: "Oceania", code: "nr" },
  { name: "New Zealand", capital: "Wellington", continent: "Oceania", code: "nz" },
  { name: "Palau", capital: "Ngerulmud", continent: "Oceania", code: "pw" },
  { name: "Papua New Guinea", capital: "Port Moresby", continent: "Oceania", code: "pg" },
  { name: "Samoa", capital: "Apia", continent: "Oceania", code: "ws" },
  { name: "Solomon Islands", capital: "Honiara", continent: "Oceania", code: "sb" },
  { name: "Tonga", capital: "Nukuʻalofa", continent: "Oceania", code: "to" },
  { name: "Tuvalu", capital: "Funafuti", continent: "Oceania", code: "tv" },
  { name: "Vanuatu", capital: "Port Vila", continent: "Oceania", code: "vu" }
];
