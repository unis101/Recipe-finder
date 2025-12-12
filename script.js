const searchBtn = document.getElementById("search-btn");
const mealList = document.getElementById("meal");
const mealDetailsContent = document.querySelector(".meal-details-content");
const recipeCloseBtn = document.getElementById("recipe-close-btn");

// Event listeners
searchBtn.addEventListener("click", getMealList);
mealList.addEventListener("click", getMealRecipe);
recipeCloseBtn.addEventListener("click", () => {
  mealDetailsContent.parentElement.classList.remove("showRecipe");
});

// Fetch meals by ingredient
async function getMealList() {
  const searchInputTxt = document.getElementById("search-input").value.trim();
  if (!searchInputTxt) return;

  mealList.innerHTML = "<p>Loading meals...</p>";

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?i=${encodeURIComponent(
        searchInputTxt
      )}`
    );
    const data = await res.json();

    if (data.meals) {
      renderMealList(data.meals);
      mealList.classList.remove("notFound");
    } else {
      mealList.innerHTML = "<p>Sorry, no meals found!</p>";
      mealList.classList.add("notFound");
    }
  } catch (error) {
    console.error(error);
    mealList.innerHTML = "<p>Something went wrong. Try again.</p>";
  }
}

// Render meals dynamically
function renderMealList(meals) {
  mealList.innerHTML = meals
    .map(
      (meal) => `
    <div class="meal-item" data-id="${meal.idMeal}">
      <div class="meal-img">
        <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
      </div>
      <div class="meal-name">
        <h3>${meal.strMeal}</h3>
        <a href="#" class="recipe-btn">Get Recipe</a>
      </div>
    </div>
  `
    )
    .join("");
}

// Fetch and display recipe modal
async function getMealRecipe(e) {
  e.preventDefault();
  if (!e.target.classList.contains("recipe-btn")) return;

  const mealItem = e.target.closest(".meal-item");
  if (!mealItem) return;

  const mealId = mealItem.dataset.id;

  try {
    const res = await fetch(
      `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
    );
    const data = await res.json();
    showRecipeModal(data.meals[0]);
  } catch (error) {
    console.error(error);
    alert("Could not load recipe. Please try again.");
  }
}

// Display modal with full recipe including ingredients
function showRecipeModal(meal) {
  // Get ingredients and measures dynamically
  let ingredients = "";
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim() !== "") {
      ingredients += `<li>${ingredient} - ${measure}</li>`;
    }
  }

  mealDetailsContent.innerHTML = `
    <h2 class="recipe-title">${meal.strMeal}</h2>
    <p class="recipe-category">${meal.strCategory}</p>
    <div class="recipe-meal-img">
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}" />
    </div>
    <div class="recipe-instruct">
      <h3>Instructions</h3>
      <p>${meal.strInstructions}</p>
    </div>
    <div class="recipe-ingredients">
      <h3>Ingredients</h3>
      <ul>${ingredients}</ul>
    </div>
    <div class="recipe-link">
      <a href="${meal.strYoutube}" target="_blank" rel="noopener">Watch Video</a>
    </div>
  `;

  mealDetailsContent.parentElement.classList.add("showRecipe");
}