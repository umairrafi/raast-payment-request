import { renderHome, renderDemo } from "./pages/home.js";
import { renderRegister, bindRegister } from "./pages/register.js";
import { renderPay, bindPay } from "./pages/pay.js";
import { renderMerchant, bindMerchant } from "./pages/merchant.js";

const app = document.getElementById("app");

function parseRoute() {
  const hash = location.hash.replace(/^#/, "") || "/";
  const [path, query] = hash.split("?");
  const parts = path.split("/").filter(Boolean);
  const params = new URLSearchParams(query || "");

  if (parts.length === 0) return { name: "home" };
  if (parts[0] === "register") return { name: "register" };
  if (parts[0] === "demo") return { name: "demo" };
  if (parts[0] === "pay" && parts[1]) {
    return {
      name: "pay",
      slug: parts[1],
      amount: params.get("amount") || "",
      ref: params.get("ref") || "",
    };
  }
  if (parts[0] === "merchant" && parts[1]) {
    return { name: "merchant", slug: parts[1], isNew: params.get("new") === "1" };
  }
  return { name: "notfound" };
}

async function render() {
  const route = parseRoute();

  switch (route.name) {
    case "home":
      app.innerHTML = renderHome();
      break;
    case "demo":
      app.innerHTML = renderDemo();
      break;
    case "register":
      app.innerHTML = renderRegister();
      bindRegister(app);
      break;
    case "pay":
      app.innerHTML = renderPay(route.slug);
      await bindPay(app, route.slug, {
        amount: route.amount,
        ref: route.ref,
      });
      break;
    case "merchant":
      app.innerHTML = renderMerchant(route.slug, route.isNew);
      await bindMerchant(app, route.slug);
      break;
    default:
      app.innerHTML = `<div class="page narrow"><h1>Not found</h1><p><a href="#/">Home</a></p></div>`;
  }

  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
