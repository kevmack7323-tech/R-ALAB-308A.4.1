import * as Carousel from "./Carousel.js";
import { API_KEY } from "./keys.js";


// import axios from "axios";

// The breed selection input element.
const breedSelect = document.getElementById("breedSelect");
// The information section div element.
const infoDump = document.getElementById("infoDump");
// The progress bar div element.
const progressBar = document.getElementById("progressBar");
// The get favourites button element.
const getFavouritesBtn = document.getElementById("getFavouritesBtn");

const BASE_URL = "https://api.thecatapi.com"
// Step 0: Store your API key in the keys.js file.

axios.defaults.baseURL = BASE_URL;
axios.defaults.headers.common["x-api-key"] = API_KEY;
/**
 * 1. Create an async function "initialLoad" that does the following:
 * - Retrieve a list of breeds from the cat API using fetch().
 * - Create new <options> for each of these breeds, and append them to breedSelect.
 *  - Each option should have a value attribute equal to the id of the breed.
 *  - Each option should display text equal to the name of the breed.
 * This function should execute immediately.
 */
async function initialLoad() {
  try {
    const response = await fetch(`https://api.thecatapi.com/v1/breeds?${API_KEY}`)
    const breeds = await response.json();
    console.log(breeds)
    breeds.forEach(breed => {
      const option = document.createElement("option");
      option.value = breed.id;
      option.textContent = breed.name;
      breedSelect.appendChild(option);
    });
    breedSelect.addEventListener('change', breedSelectHandler);

  }
  catch {
    console.log("Error completing initial load.")
  }
};

/**
 * 2. Create an event handler for breedSelect that does the following:
 * - Retrieve information on the selected breed from the cat API using fetch().
 *  - Make sure your request is receiving multiple array items!
 *  - Check the API documentation if you're only getting a single object.
 * - For each object in the response array, create a new element for the carousel.
 *  - Append each of these new elements to the carousel.
 * - Use the other data you have been given to create an informational section within the infoDump element.
 *  - Be creative with how you create DOM elements and HTML.
 *  - Feel free to edit index.html and styles.css to suit your needs, but be careful!
 *  - Remember that functionality comes first, but user experience and design are important.
 * - Each new selection should clear, re-populate, and restart the Carousel.
 * - Add a call to this function to the end of your initialLoad function above to create the initial carousel.
 */
async function breedSelectHandler() {
  const breedSelectedId = breedSelect.value;
  infoDump.innerHTML = '';
  Carousel.clear()
  try {
    const response = await axios.get("/v1/images/search?breed_ids=" + breedSelectedId, {
      onDownloadProgress: updateProgress
    });
    if (response.data.length === 0) {
      infoDump.innerHTML = `
      <h3>No Images Found</h3>
      <p>THe Cat API has data on this breed, but currently does not have any pictures available in its database. Try selecting another breed!</p>
      `;
      return;
    }

    buildCarousel(response.data);

    if (response.data.length > 0 && response.data[0].breeds?.length > 0) {
      const breed = response.data[0].breeds[0];
      infoDump.innerHTML = `
      <h3>${breed.name}</h3>
      <p>${breed.description}</p>
      <p><strong>Temperament:</strong> ${breed.temperament}</p>
      `;
    }
  }
  catch (error) {
    console.log("Error")
  }
}
breedSelectHandler()

function loading() {
  initialLoadAxios()

}
loading()

/**
 * 3. Fork your own sandbox, creating a new one named "JavaScript Axios Lab."
*/
async function initialLoadAxios() {
  try {
    const breeds = await axios.get("/v1/breeds");

    // console.log(breeds);

    breeds.data.forEach(breed => {
      const option = document.createElement("option");
      option.value = breed.id
      option.textContent = breed.name;
      breedSelect.appendChild(option);
    });
    breedSelect.addEventListener('change', breedSelectHandler);

    if (breedSelect.value) {
      breedSelectHandler();
    }
  }
  catch (error) {
    console.error("Error completing initial load:", error);
  }
};

async function getFavourites() {
  infoDump.innerHTML = `<h3>Your Favourites</h3>`;
  try {
    const response = await axios.get("/v1/favourites", {
      onDownloadProgress: updateProgress
    });
    console.log("--- GET FAVOURITES DEBUG ---");
    console.log("Full Response Object:", response);
    console.log("The Data Array:", response.data);
    buildCarousel(response.data);
  } catch (error) {
    console.error("Error retrieving favourites:", error);
  }
}

getFavouritesBtn.addEventListener("click", getFavourites);
/**
 * 4. Change all of your fetch() functions to axios!
 * - axios has already been imported for you within index.js.
 * - If you've done everything correctly up to this point, this should be simple.
 * - If it is not simple, take a moment to re-evaluate your original code.
 * - Hint: Axios has the ability to set default headers. Use this to your advantage
 *   by setting a default header with your API key so that you do not have to
 *   send it manually with all of your requests! You can also set a default base URL!
/
/**
 * 5. Add axios interceptors to log the time between request and response to the console.
 * - Hint: you already have access to code that does this!
 * - Add a console.log statement to indicate when requests begin.
 * - As an added challenge, try to do this on your own without referencing the lesson material.
 */

// Add a request interceptor
axios.interceptors.request.use(
  function (config) {
    progressBar.style.width = '0%';
    document.body.style.cursor = 'progress';
    console.log("request begins:", new Date());
    return config;
  },
  function (error) {
    document.body.style.cursor = 'default';
    return Promise.reject(error);
  }
);

// Add a response interceptor
axios.interceptors.response.use(
  function (response) {
    document.body.style.cursor = 'default';
    console.log("response begins:", new Date());
    return response;
  },
  function (error) {
    document.body.style.cursor = 'default';
    return Promise.reject(error);
  }
);

/**
 * 6. Next, we'll create a progress bar to indicate the request is in progress.
 * - The progressBar element has already been created for you.
 *  - You need only to modify its "width" style property to align with the request progress.
 * - In your request interceptor, set the width of the progressBar element to 0%.
 *  - This is to reset the progress with each request.
 * - Research the axios onDownloadProgress config option.
 * - Create a function "updateProgress" that receives a ProgressEvent object.
 *  - Pass this function to the axios onDownloadProgress config option in your event handler.
 * - console.log your ProgressEvent object within updateProgess, and familiarize yourself with its structure.
 *  - Update the progress of the request using the properties you are given.
 * - Note that we are not downloading a lot of data, so onDownloadProgress will likely only fire
 *   once or twice per request to this API. This is still a concept worth familiarizing yourself
 *   with for future projects.
 */
function updateProgress(event) {
  if (event.lengthComputable || event.total) {
    const percentCompleted = Math.round((event.loaded * 100) / event.total);
    console.log(`ProgressEvent: Loaded ${event.loaded} of ${event.total} bytes (${percentCompleted})`);
    progressBar.style.width = `${percentCompleted}%`
  }
};

/**
 * 7. As a final element of progress indication, add the following to your axios interceptors:
 * - In your request interceptor, set the body element's cursor style to "progress."
 * - In your response interceptor, remove the progress cursor style from the body element.
 */
/**
 * 8. To practice posting data, we'll create a system to "favourite" certain images.
 * - The skeleton of this function has already been created for you.
 * - This function is used within Carousel.js to add the event listener as items are created.
 *  - This is why we use the export keyword for this function.
 * - Post to the cat API's favourites endpoint with the given ID.
 * - The API documentation gives examples of this functionality using fetch(); use Axios!
 * - Add additional logic to this function such that if the image is already favourited,
 *   you delete that favourite using the API, giving this function "toggle" functionality.
 * - You can call this function by clicking on the heart at the top right of any image.
 */
export async function favourite(imgId) {
  if (!imgId) {
    console.error("Cannot favorite: imgId is undefined or missing!");
    return;
  }
  try {
    const favsResponse = await axios.get("/v1/favourites");
    console.log("All Current Favorites on Server:", favsResponse.data);
    const existingFav = favsResponse.data.find(fav => fav.image_id === imgId);

    if (existingFav) {
      console.log(`Found match! Deleting Favorite ID: ${existingFav.id}`);
      await axios.delete(`/v1/favourites/${existingFav.id}`);
      console.log(`Successfully removed image ${imgId} from favourites.`);
    } else {
      console.log(`No match found. Posting new favorite for Image ID: ${imgId}`);
      await axios.post("/v1/favourites", { image_id: imgId });
      console.log(`Successfully added image ${imgId} to favourites.`);
    }
  } catch (error) {
    console.error("Error toggling favourite status:", error);
  }
}

/**
 * 9. Test your favourite() function by creating a getFavourites() function.
 * - Use Axios to get all of your favourites from the cat API.
 * - Clear the carousel and display your favourites when the button is clicked.
 *  - You will have to bind this event listener to getFavouritesBtn yourself.
 *  - Hint: you already have all of the logic built for building a carousel.
 *    If that isn't in its own function, maybe it should be so you don't have to
 *    repeat yourself in this section.
 */
function buildCarousel(images) {
  Carousel.clear();

  images.forEach(img => {
    let url = "";
    let id = "";
    if (img.image) {
      url = img.image.url;
      id = img.image.id;
    } else {
      url = img.url;
      id = img.id;
    }

    if (url) {
      const carouselItem = Carousel.createCarouselItem(url, "Cat Image", id);
      Carousel.appendCarousel(carouselItem);
    }
  });
  Carousel.start();
}







/**
 * 10. Test your site, thoroughly!
 * - What happens when you try to load the Malayan breed?
 *  - If this is working, good job! If not, look for the reason why and fix it!
 * - Test other breeds as well. Not every breed has the same data available, so
 *   your code should account for this.
 */
