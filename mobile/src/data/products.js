import { imageUrl } from './config';

// One line per product: [name, retailPrice in Rs, short detail]
// Brand "PureFlow" is fictional, so there are no trademark problems.
const catalog = {
  Purifiers: [
    ['RO+UV Copper Purifier 8L', 15999, '8 stage, copper infusion'],
    ['RO+UV+UF Purifier 10L', 14499, '10 stage, for hard water'],
    ['Alkaline RO Purifier 9L', 17999, 'Balances pH, adds minerals'],
    ['Under-Sink RO Purifier 12L', 19999, 'Hidden fitting, dispenser tap'],
    ['Wall-Mount RO Purifier 7L', 12999, 'Slim body, 7 stage'],
    ['UV Gravity Purifier 12L', 4999, 'No electricity for flow'],
    ['UF Gravity Purifier 10L', 3299, 'Low cost, family use'],
    ['Table-Top RO Purifier 6L', 10999, 'Compact for small kitchens'],
    ['Smart RO Purifier with TDS Display 10L', 21999, 'Live TDS and filter alerts'],
    ['Mineral RO Purifier 8L', 13499, 'Mineral cartridge included'],
    ['Commercial RO Plant 25 LPH', 38999, 'Shops and small offices'],
    ['Commercial RO Plant 50 LPH', 58999, 'Schools and clinics'],
    ['Hot and Cold RO Purifier 9L', 24999, 'Three water temperatures'],
    ['Copper Alkaline Purifier 11L', 22499, 'Copper plus alkaline boost'],
  ],
  Dispensers: [
    ['Floor Hot and Cold Dispenser', 11999, 'Top-load 20L bottle'],
    ['Table-Top Hot and Cold Dispenser', 7499, 'Fits on a counter'],
    ['Bottom-Load Dispenser', 14999, 'No heavy lifting'],
    ['Top-Load Dispenser with Cabinet', 9999, 'Storage cabinet below'],
    ['Manual Bottle Pump Dispenser', 899, 'Fits 20L cans'],
    ['Three-Temperature Dispenser', 16999, 'Hot, warm and cold'],
    ['Compressor Cooling Dispenser', 13999, 'Chills fast'],
    ['Touchless Sensor Dispenser', 18999, 'Hygienic, hands-free'],
  ],
  Pumps: [
    ['RO Booster Pump 75 GPD', 1899, 'For low pressure lines'],
    ['RO Booster Pump 100 GPD', 2199, 'Higher flow'],
    ['RO Booster Pump 150 GPD', 2699, 'For large purifiers'],
    ['Diaphragm Pump 24V', 1799, 'Quiet running'],
    ['Water Transfer Pump 0.5 HP', 3999, 'Tank to purifier'],
    ['Self-Priming Pump 1 HP', 6499, 'Home water supply'],
    ['Pressure Booster Pump 12V', 2399, 'Compact design'],
    ['Dosing Pump', 3499, 'Commercial plants'],
  ],
  Filters: [
    ['Sediment Filter 10 inch', 199, 'Removes dust and sand'],
    ['Carbon Block Filter 10 inch', 349, 'Removes chlorine and odour'],
    ['RO Membrane 75 GPD', 1299, 'Core RO membrane'],
    ['RO Membrane 100 GPD', 1599, 'Higher output'],
    ['UV Lamp 11W', 499, 'Kills bacteria and virus'],
    ['UV Lamp 6W', 349, 'For gravity purifiers'],
    ['Alkaline Cartridge', 599, 'Adds pH balance'],
    ['Copper Cartridge', 649, 'Copper infusion'],
    ['Inline Post Carbon Filter', 249, 'Final taste polish'],
    ['Candle Filter', 399, 'Gravity purifiers'],
    ['Whole House Filter 20 inch', 3499, 'Filters the main line'],
    ['Fridge Water Filter', 899, 'Replacement cartridge'],
  ],
  Spares: [
    ['Solenoid Valve 24V', 299, 'Controls water inlet'],
    ['SMPS Adapter 24V', 449, 'Power supply'],
    ['Float Valve', 149, 'Stops tank overflow'],
    ['Pressure Switch', 249, 'High and low pressure cut'],
    ['Flow Restrictor', 99, 'Keeps recovery ratio right'],
    ['Purifier Tap', 179, 'Chrome faucet'],
    ['Water Pipe 1/4 inch 10m', 349, 'Food grade tubing'],
    ['Quick Connector Set', 199, 'Pack of 10'],
    ['Storage Tank 12L', 799, 'Replacement tank'],
    ['Membrane Housing', 549, 'Holds the RO membrane'],
    ['TDS Meter', 399, 'Digital, pocket size'],
    ['Pre-Filter Housing 10 inch', 899, 'Transparent bowl'],
  ],
};

const WHOLESALE_RATE = 0.78; // dealers pay 78% of retail price

// Turn the table above into objects the app can use.
const products = [];
let id = 1;
Object.keys(catalog).forEach((category) => {
  catalog[category].forEach(([name, price, detail]) => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    products.push({
      id: String(id++),
      name,
      category,
      detail,
      retailPrice: price,
      wholesalePrice: Math.round(price * WHOLESALE_RATE),
      image: imageUrl(slug),
      slug,
    });
  });
});

export const categories = ['All', ...Object.keys(catalog)];
export default products;
