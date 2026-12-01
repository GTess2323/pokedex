/*
  Pokédex (STARTER)
  -----------------
  The HTML and CSS are finished. Your job is to write the JavaScript.
  Follow the lesson guide. Each TODO below matches one step.
  API: https://pokeapi.co/api/v2 (free, no API key)
*/

// STEP 1: Settings, variables and page elements
// TODO
const BASE_URL = "https://pokeapi.co/api/v2";
const LIMIT = 20;
let offset = 0;

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const message = document.getElementById("message");

const placeholder = document.getElementById("placeholder");
const details = document.getElementById("details");
const detailImage = document.getElementById("detailImage");
const detailName = document.getElementById("detailName");
const detailType = document.getElementById("detailType");
const detailHeight = document.getElementById("detailHeight");
const detailWeight = document.getElementById("detailWeight");
const stats = document.getElementById("stats");

const list = document.getElementById("list");
const prevButton = document.getElementById("prevButton");
const nextButton = document.getElementById("nextButton");
const pageText = document.getElementById("pageText");


// STEP 2: Fetch ONE Pokémon (showPokemon)
// TODO
async function showPokemon(pokemonId) {
  const url = `${BASE_URL}/pokemon/${pokemonId}`;

  message.textContent = "Loading..."
  try {
    const response = await fetch(url);
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Pokemon not found");
      }
      throw new Error("Something went wrong. Try again");
    }
    const data = await response.json();
    displayDetails(data);
  } catch (error) {
    message.textContent = error.message;
  } finally {
    setTimeout(() => {
      message.textContent = "";
    }, 2000);
  }
}


// STEP 3 and 4: Show a Pokémon's details (displayDetails)
// TODO

function baseStatPercent(stat) {
  return parseInt((stat * 100)/255);
}

function displayDetails(data) {
  detailImage.alt = data.name;
  detailImage.src = data.sprites.other["official-artwork"].front_default;
  detailName.textContent = `${data.name} #${data.id}`;
  const typeNames = data.types.map(item => item.type.name)
  detailType.textContent = `Type: ${typeNames.join(", ")}`;
  detailHeight.textContent = `Height: ${((data.height/10) * 3.28084).toFixed(2)} ft`;
  detailWeight.textContent = `Weight: ${((data.weight/10) * 2.20462).toFixed(2)} lbs`;

  console.log(data.stats);
  stats.innerHTML = "";
  data.stats.forEach(item => {
    stats.innerHTML += `
          <div class="stat-row">
            <span class="stat-name">${item.stat.name}</span>
            <span class="stat-value">${item.base_stat}</span>
            <div class="bar-background">
              <div class="bar" style="width: ${baseStatPercent(item.base_stat)}%;"></div>
            </div>
          </div>`
  })

  placeholder.classList.add("hidden");
  details.classList.remove("hidden");
  highlightSelectedCard(data.id);
}


// STEP 5: Search form (event + error handling)
// TODO
searchForm.addEventListener("submit", event => {
  event.preventDefault();
  const searchKeyword = searchInput.value;
  showPokemon(searchKeyword);
})


// STEP 6: Browse list (getIdFromUrl, displayList, loadPage)
// TODO

function getIdFromUrl(url) {
  const urlParts = url.split("/");
  return urlParts[urlParts.length - 2];
}

function displayList(data) {
  list.innerHTML = "";
  data.forEach(pokemon => {
    const card = document.createElement("div");
    card.classList.add("card");
    const id = getIdFromUrl(pokemon.url);
    card.dataset.id = id;
    const imgUrl = `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`
    card.innerHTML = `
    <img src="${imgUrl}" alt="${pokemon.name}">
    <h3>${pokemon.name}</h3>
    <p>#${id}</p>
    `
    card.addEventListener("click", () => {
      showPokemon(id);
    })
    list.appendChild(card);
  })
}

async function loadPage() {
  const url = `${BASE_URL}/pokemon?offset=${offset}&limit=${LIMIT}`;
  message.textContent = "Loading...";
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error("Could not load pokemons. Try again later");
    }
    const data = await response.json();
    displayList(data.results);
    message.textContent = "";

    prevButton.disabled = data.previous === null;
    nextButton.disabled = data.next === null;
  } catch (error) {
    message.textContent = error.message;
  }
}

loadPage();


// STEP 7: Pagination (Previous / Next)
// TODO

nextButton.addEventListener("click", () => {
  offset = offset + LIMIT;
  loadPage();
})

prevButton.addEventListener("click", () => {
  offset = offset - LIMIT;
  loadPage();
})

// STEP 8: Highlight the selected card
// TODO

function highlightSelectedCard(id) {
  const cards = document.querySelectorAll(".card");
  cards.forEach(card => {
    if (card.dataset.id == id) {
      card.classList.toggle("selected");
    } else {
      card.classList.remove("selected");
    }
  })
}