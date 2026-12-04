const $ = (id) => document.getElementById(id);
const API = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

let favourites = [];
try { favourites = JSON.parse(localStorage.getItem("favourites")) || []; } catch { favourites = []; }
let current = []; // recipes now on screen
let showingFavourites = false;

function add(parent, tag, text) {
  const element = document.createElement(tag);
  element.textContent = text || "";
  parent.append(element);
  return element;
}

function render(meals) {
  current = meals;
  $("results").innerHTML = "";
  meals.forEach((meal) => {
    const card = add($("results"), "article");
    const image = add(card, "img");
    image.src = meal.strMealThumb;
    image.alt = meal.strMeal;
    add(card, "h3", meal.strMeal);
    const details = add(card, "details");
    add(details, "summary", "How to cook");
    add(details, "p", meal.strInstructions);

    const saved = favourites.some((f) => f.idMeal === meal.idMeal);
    add(card, "button", saved ? "Remove favourite" : "Save favourite").addEventListener("click", () => {
      favourites = saved ? favourites.filter((f) => f.idMeal !== meal.idMeal) : [...favourites, meal];
      localStorage.setItem("favourites", JSON.stringify(favourites));
      render(showingFavourites ? favourites : current);
    });
  });
}

async function search(query) {
  showingFavourites = false;
  $("message").textContent = "Loading...";
  render([]);
  try {
    const response = await fetch(API + encodeURIComponent(query));
    if (!response.ok) throw new Error("Request failed");
    const data = await response.json();
    if (showingFavourites) return; // user switched view while loading
    const meals = data.meals || []; // API gives null when nothing matches
    $("message").textContent = meals.length ? "" : "No recipes found.";
    render(meals);
  } catch {
    $("message").textContent = "Could not load recipes. Check your internet and try again.";
  }
}

$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  const query = $("query").value.trim();
  if (query) search(query);
  else $("message").textContent = "Type a dish name first.";
});

$("showFav").addEventListener("click", () => {
  showingFavourites = true;
  $("message").textContent = favourites.length ? "Your favourites" : "No favourites yet.";
  render(favourites);
});
