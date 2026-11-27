import { CURRENCY_STORAGE_KEY } from "./currency-store";
import { CURRENCIES } from "./money";

/**
 * Runs in <head> before the first paint. Reads the saved currency and sets
 * <html data-currency>, so returning shoppers never see a flash of USD prices.
 * Any error leaves the server default (USD) in place.
 */
export const CURRENCY_INIT_SCRIPT = `(function(){try{var s=JSON.parse(localStorage.getItem(${JSON.stringify(
  CURRENCY_STORAGE_KEY,
)}));var c=s&&s.state&&s.state.currency;if(${JSON.stringify(
  CURRENCIES,
)}.indexOf(c)>-1)document.documentElement.dataset.currency=c}catch(e){}})();`;
