const openingCatalogue = [
  { id: 101, name: "Laptop Pro", category: "Electronics", listPrice: 1200, inStock: true },
  { id: 102, name: "T-shirt Black", category: "Apparel", listPrice: 25, inStock: true },
  { id: 103, name: "Coffee Mug", category: "Home", listPrice: 10, inStock: false },
  { id: 104, name: "Smartphone X", category: "Electronics", listPrice: 800, inStock: true },
  { id: 105, name: "Jeans Blue", category: "Apparel", listPrice: 75, inStock: true },
];

const mechanicalKeyboard = {
  id: 106,
  name: "Mechanical Keyboard",
  category: "Electronics",
  listPrice: 150,
  inStock: true,
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);

const calculateDiscountedPrice = (price, discountRate) =>
  price * (1 - discountRate);

const laptop = openingCatalogue.find((product) => product.id === 101);
const laptopPromotion = {
  ...laptop,
  promotionalPrice: calculateDiscountedPrice(laptop.listPrice, 0.15),
};
const availableElectronics = openingCatalogue
  .filter((product) => product.category === "Electronics" && product.inStock)
  .map(({ id, name }) => ({ id, name }));
const openingTotal = openingCatalogue.reduce(
  (total, product) => total + product.listPrice,
  0,
);
const previewCatalogue = [...openingCatalogue, mechanicalKeyboard];
const { name, category, listPrice, inStock } = laptopPromotion;

function generateCustomBio(firstName) {
  return new Promise((resolve) => {
    setTimeout(
      () =>
        resolve(
          `Welcome to the university store, ${firstName}! We’re glad you’re here.`,
        ),
      1500,
    );
  });
}

function renderCatalogue() {
  const catalogueBody = document.querySelector("#catalogue-body");
  const availableElectronicsList = document.querySelector(
    "#available-electronics",
  );
  const previewList = document.querySelector("#preview-catalogue");

  openingCatalogue.forEach((product) => {
    const row = document.createElement("tr");
    const productCell = document.createElement("th");
    productCell.scope = "row";
    productCell.textContent = `${product.name} (${product.id})`;

    const categoryCell = document.createElement("td");
    categoryCell.textContent = product.category;

    const priceCell = document.createElement("td");
    priceCell.textContent = formatPrice(product.listPrice);

    const stockCell = document.createElement("td");
    const stockBadge = document.createElement("span");
    stockBadge.className = `stock-badge ${product.inStock ? "in-stock" : "out-of-stock"}`;
    stockBadge.textContent = product.inStock ? "In stock" : "Out of stock";
    stockCell.append(stockBadge);
    row.append(productCell, categoryCell, priceCell, stockCell);
    catalogueBody.append(row);
  });

  availableElectronics.forEach((product) => {
    const item = document.createElement("li");
    item.textContent = `${product.name} (${product.id})`;
    availableElectronicsList.append(item);
  });

  previewCatalogue.forEach((product) => {
    const item = document.createElement("li");
    item.textContent = `${product.name} (${product.id})`;
    previewList.append(item);
  });

  document.querySelector("#catalogue-total").textContent =
    formatPrice(openingTotal);
  document.querySelector("#preview-count").textContent =
    `${previewCatalogue.length} products`;
  document.querySelector("#promotion-name").textContent = laptopPromotion.name;
  document.querySelector("#original-price").textContent =
    formatPrice(laptopPromotion.listPrice);
  document.querySelector("#promotional-price").textContent =
    formatPrice(laptopPromotion.promotionalPrice);
  document.querySelector("#product-description").textContent =
    `${name} is in ${category}, priced at ${formatPrice(listPrice)}, and is ${inStock ? "in stock" : "out of stock"}.`;
}

function setNewsLoading() {
  const newsContent = document.querySelector("#news-content");
  newsContent.setAttribute("aria-busy", "true");
  newsContent.replaceChildren();
  const message = document.createElement("p");
  message.className = "loading-message";
  message.textContent = "Loading recent headlines…";
  newsContent.append(message);
}

function getStorySource(story) {
  if (!story.url) {
    return "Hacker News";
  }

  try {
    return new URL(story.url).hostname.replace(/^www\./, "");
  } catch {
    return "Hacker News";
  }
}

function renderNewsStories(stories) {
  const newsContent = document.querySelector("#news-content");
  newsContent.setAttribute("aria-busy", "false");
  newsContent.replaceChildren();

  if (stories.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "empty-message";
    emptyMessage.textContent = "No recent headlines are available right now.";
    newsContent.append(emptyMessage);
    return;
  }

  const storyList = document.createElement("ol");
  storyList.className = "news-list";

  stories.forEach((story) => {
    const item = document.createElement("li");
    const title = document.createElement("a");
    title.className = "story-title";
    title.textContent = story.title;
    title.href =
      typeof story.url === "string" && /^https?:\/\//i.test(story.url)
        ? story.url
        : `https://news.ycombinator.com/item?id=${encodeURIComponent(story.id)}`;
    title.target = "_blank";
    title.rel = "noopener noreferrer";

    const source = document.createElement("span");
    source.className = "story-source";
    source.textContent = getStorySource(story);
    item.append(title, source);
    storyList.append(item);
  });

  newsContent.append(storyList);
}

function renderNewsError(error) {
  const newsContent = document.querySelector("#news-content");
  newsContent.setAttribute("aria-busy", "false");
  newsContent.replaceChildren();

  const message = document.createElement("p");
  message.className = "error-message";
  const reason = error instanceof Error ? ` (${error.message})` : "";
  message.textContent =
    `Headlines couldn’t be loaded${reason}. Check your connection and try again.`;

  const retryButton = document.createElement("button");
  retryButton.type = "button";
  retryButton.className = "text-button";
  retryButton.textContent = "Retry headlines";
  retryButton.addEventListener("click", loadNews);

  newsContent.append(message, retryButton);
}

async function loadNews() {
  setNewsLoading();

  try {
    const idsResponse = await fetch(
      "https://hacker-news.firebaseio.com/v0/topstories.json",
    );
    if (!idsResponse.ok) {
      throw new Error(`The news service returned HTTP ${idsResponse.status}.`);
    }

    const storyIds = await idsResponse.json();
    if (!Array.isArray(storyIds)) {
      throw new Error("The news service returned an invalid response.");
    }

    const stories = await Promise.all(
      storyIds.slice(0, 5).map(async (id) => {
        const response = await fetch(
          `https://hacker-news.firebaseio.com/v0/item/${encodeURIComponent(id)}.json`,
        );
        if (!response.ok) {
          throw new Error(`A headline request returned HTTP ${response.status}.`);
        }
        return response.json();
      }),
    );

    renderNewsStories(
      stories.filter(
        (story) =>
          story &&
          story.type === "story" &&
          typeof story.title === "string" &&
          story.title,
      ),
    );
  } catch (error) {
    console.error("Failed to fetch technology headlines:", error);
    renderNewsError(error);
  }
}

let customerRequestId = 0;

async function loadDemoCustomer() {
  const requestId = ++customerRequestId;
  const nameElement = document.querySelector("#customer-name");
  const emailElement = document.querySelector("#customer-email");
  const statusElement = document.querySelector("#customer-status");

  nameElement.textContent = "";
  emailElement.textContent = "";
  statusElement.className = "customer-status";
  statusElement.textContent = "Loading demo customer…";

  let profileLoaded = false;

  try {
    const response = await fetch("https://randomuser.me/api/");
    if (!response.ok) {
      throw new Error(`The customer service returned HTTP ${response.status}.`);
    }

    const data = await response.json();
    const profile = data?.results?.[0];
    const firstName = profile?.name?.first;
    const lastName = profile?.name?.last;
    const email = profile?.email;
    if (
      typeof firstName !== "string" ||
      typeof lastName !== "string" ||
      typeof email !== "string"
    ) {
      throw new Error("The customer service returned an incomplete profile.");
    }

    if (requestId !== customerRequestId) {
      return;
    }

    profileLoaded = true;
    nameElement.textContent = `${firstName} ${lastName}`;
    emailElement.textContent = email;
    statusElement.textContent = "Preparing welcome message…";

    const welcomeMessage = await generateCustomBio(firstName);
    if (requestId === customerRequestId) {
      statusElement.textContent = welcomeMessage;
    }
  } catch (error) {
    if (requestId !== customerRequestId) {
      return;
    }

    console.error("Failed to fetch the demo customer or prepare the welcome message:", error);
    statusElement.className = "customer-status error-message";
    const reason = error instanceof Error ? ` (${error.message})` : "";
    statusElement.textContent = profileLoaded
      ? `The welcome message couldn’t be prepared${reason}. Please try again.`
      : `The customer profile couldn’t be loaded${reason}. Please try again.`;
  }
}

renderCatalogue();
document
  .querySelector("#load-customer")
  .addEventListener("click", loadDemoCustomer);
loadNews();