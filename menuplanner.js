const Menu = [
    { id: 1, name: "Adobo Rice Bowl", category: "Main", price: 120, prepTime: 12 },
    { id: 2, name: "Sinigang Soup", category: "Main", price: 100, prepTime: 20 },
    { id: 3, name: "Lumpiang Shanghai", category: "Appetizer", price: 90, prepTime: 18 },
    { id: 4, name: "Calamansi Iced Tea", category: "Drink", price: 50, prepTime: 3 },
    { id: 5, name: "Fruit Salad", category: "Dessert", price: 80, prepTime: 10 },
  ];


  
  function averagePrice(menu) {
    if (!menu || menu.length === 0) return 0;
    const total = menu.reduce((sum, item) => sum + Number(item.price || 0), 0);
    return Number((total / menu.length).toFixed(2));
  }


  
  function filterByCategory(menu, category) {
    if (!menu) return [];
    const target = String(category || "").trim().toLowerCase();
    return menu.filter(item => (item.category || "").toLowerCase() === target);
  }


  
  function mostExpensiveItem(menu) {
    if (!menu || menu.length === 0) return null;
    return menu.reduce((best, item) => (item.price > (best.price || 0) ? item : best), menu[0]);
  }


  
  function groupByPrepTime(menu, ranges) {
    const result = {};
    ranges.forEach(r => { result[r.name] = []; });
    result["Uncategorized"] = [];
    menu.forEach(item => {
      const t = Number(item.prepTime);
      const found = ranges.find(r => t >= r.min && t <= r.max);
      if (found) result[found.name].push(item);
      else result["Uncategorized"].push(item);
    });
    return result;
  }


  
  function fetchNewMenuItemsSimulated(delayMs = 800) {
    const newItems = [
      { id: 6, name: "Halo Halo", category: "Dessert", price: 130, prepTime: 10 },
      { id: 7, name: "Grilled Tuna", category: "Main", price: 300, prepTime: 20 },
    ];
    return new Promise(resolve => {
      setTimeout(() => resolve(newItems), delayMs);
    });
  }


  
  async function demo() {
    console.log("Initial menu:", Menu);
    console.log("Average price:", averagePrice(Menu));
    console.log("Appetizers:", filterByCategory(Menu, "Appetizer"));
    console.log("Most expensive:", mostExpensiveItem(Menu));

    const ranges = [
      { name: "Fast 0-5", min: 0, max: 5 },
      { name: "Quick 6-12", min: 6, max: 12 },
      { name: "Regular 13-20", min: 13, max: 20 },
      { name: "Slow 21-60", min: 21, max: 60 },
    ];


    console.log("Grouped by prep time:", groupByPrepTime(Menu, ranges));
    const fetched = await fetchNewMenuItemsSimulated();
    const updated = Menu.concat(fetched);
    console.log("After fetch added:", updated);
    console.log("New average price:", averagePrice(updated));

  }
  
  demo();