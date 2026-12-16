// ============================================================
// BMS Portal - Core Application State & Shared Utilities v3.0
// Shared state across admin.html, staff.html, and dealer.html
// ============================================================

const DEFAULT_HOME_BANNERS = [
    {
        id: "banner-sanitary-ware",
        tag: "100% VITREOUS CHINA",
        title: "Vitreous China One-Piece & Wall Hung",
        subtitle: "Tornado 4D Rimless Flush • Nano Glaze Anti-Bacterial Technology",
        badge: "10-Year Craftsmanship Guarantee",
        btnText: "Explore Sanitary Ware",
        btnTarget: "products",
        bgGradient: "transparent",
        imageUrl: "banners/banner1.jpg",
        mobileImageUrl: "banners/banner1.jpg"
    },
    {
        id: "banner-art-basins",
        tag: "DESIGNER LUXURY",
        title: "Handcrafted Art Basins & Modular Vanities",
        subtitle: "Matte Finish Table-Top Basins • Waterproof PVC Vanity Cabinets",
        badge: "Exclusive Morbi Craft",
        btnText: "View Art Basins",
        btnTarget: "products",
        bgGradient: "transparent",
        imageUrl: "banners/banner2.jpg",
        mobileImageUrl: "banners/banner2.jpg"
    },
    {
        id: "banner-kitchen-sinks",
        tag: "MODULAR KITCHEN",
        title: "Quartz Granite & 304 Steel Kitchen Sinks",
        subtitle: "Scratch-Proof Quartz Stone • Anti-Corrosion Heavy Duty Handmade Sinks",
        badge: "Direct Factory Pricing",
        btnText: "Explore Kitchen Sinks",
        btnTarget: "products",
        bgGradient: "transparent",
        imageUrl: "banners/banner3.jpg",
        mobileImageUrl: "banners/banner3.jpg"
    },
    {
        id: "banner-luxury-showers",
        tag: "WELLNESS & FITTINGS",
        title: "Concealed Rainfall Showers & Bath Fittings",
        subtitle: "Thermostatic Water Mixers • Multi-Flow Luxury Shower Systems",
        badge: "High Pressure Certified",
        btnText: "View Shower Systems",
        btnTarget: "products",
        bgGradient: "transparent",
        imageUrl: "banners/banner4.jpg",
        mobileImageUrl: "banners/banner4.jpg"
    }
];

const DEFAULT_HOME_CATEGORY_CARDS = [
    {
        id: "catcard-1",
        title: "Sanitary Ware",
        subtitle: "One-Piece, Wall-Hung & Closets",
        category: "Sanitary Ware",
        icon: "fa-toilet",
        active: true
    },
    {
        id: "catcard-2",
        title: "Kitchen Sinks",
        subtitle: "Stainless Steel, Handmade 304 & Quartz",
        category: "Kitchen Sinks",
        icon: "fa-sink",
        active: true
    },
    {
        id: "catcard-3",
        title: "Vanity Cabinets & Mirrors",
        subtitle: "PVC Vanity Cabinets & LED Mirrors",
        category: "Vanity Cabinets & Mirrors",
        icon: "fa-cubes",
        active: true
    },
    {
        id: "catcard-4",
        title: "Drain Covers & Accessories",
        subtitle: "FRP Manhole Covers & Fittings",
        category: "Drain Covers & Accessories",
        icon: "fa-circle-dot",
        active: true
    }
];

const DEFAULT_CATEGORY_TREE = {
    "Sanitary Ware": ["One Piece Closet", "Table Top Basin", "Wall Hung Closet", "Counter Wash Basin", "Water Closet & Pan"],
    "Ceramic Sanitary Ware": ["One Piece Closet", "Table Top Basin", "Wall Hung Closet", "Counter Wash Basin", "Water Closet & Pan"],
    "Kitchen Sinks": ["Stainless Steel Sink", "Handmade 304 Sink", "Quartz Granite Sink"],
    "Vanity Cabinets & Mirrors": ["PVC Vanity Cabinets", "LED Smart Mirrors"],
    "Drain Covers & Accessories": ["Manhole Drain Covers", "CP Fittings & Couplings"]
};

const DEFAULT_SUB_SUB_CATEGORY_TREE = {
    "Kitchen Sinks": {
        "Stainless Steel Sink": ["Single Bowl", "Single Bowl With Drainboard", "Double Bowl", "Double Bowl With Drainboard"],
        "Handmade 304 Sink": ["Single Bowl", "Single Bowl With Drainboard", "Double Bowl", "Double Bowl With Drainboard"],
        "Quartz Granite Sink": ["Single Bowl", "Single Bowl With Drainboard", "Double Bowl", "Double Bowl With Drainboard"]
    }
};

function getSubSubCategoryTree() {
    if (typeof state !== 'undefined' && state && state.subSubCategoryTree && Object.keys(state.subSubCategoryTree).length > 0) {
        return state.subSubCategoryTree;
    }
    return DEFAULT_SUB_SUB_CATEGORY_TREE;
}
window.getSubSubCategoryTree = getSubSubCategoryTree;

function getSubSubCategories(catName, subCatName) {
    if (!catName || !subCatName) return [];
    const tree = getSubSubCategoryTree();
    const normCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(catName) : catName;
    const catMap = tree[catName] || tree[normCat] || (DEFAULT_SUB_SUB_CATEGORY_TREE && (DEFAULT_SUB_SUB_CATEGORY_TREE[normCat] || DEFAULT_SUB_SUB_CATEGORY_TREE[catName])) || {};
    
    const subKey = Object.keys(catMap).find(k => k && k.trim().toLowerCase() === String(subCatName).trim().toLowerCase());
    if (subKey && Array.isArray(catMap[subKey])) return catMap[subKey];
    // Any new Sink sub-category automatically defaults to all 4 bowl types
    if (String(normCat || catName).toLowerCase().includes('sink') || String(subCatName).toLowerCase().includes('sink')) {
        return ["Single Bowl", "Single Bowl With Drainboard", "Double Bowl", "Double Bowl With Drainboard"];
    }
    return [];
}
window.getSubSubCategories = getSubSubCategories;

function getProductSubSubCategory(p) {
    if (!p) return '';
    if (p.subSubCategory && String(p.subSubCategory).trim() !== '') return String(p.subSubCategory).trim();
    if (p.bowlType && String(p.bowlType).trim() !== '') return String(p.bowlType).trim();
    
    // Auto-infer for sinks if model name contains bowl indicators
    const cat = p.category || '';
    const normCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(cat) : cat;
    if (normCat.toLowerCase().includes('sink')) {
        const text = ((p.model || '') + ' ' + (p.finishType || '')).toLowerCase();
        if (text.includes('drainboard') || text.includes('drain board')) {
            return text.includes('double') ? 'Double Bowl With Drainboard' : 'Single Bowl With Drainboard';
        }
        if (text.includes('double')) return 'Double Bowl';
        if (text.includes('single')) return 'Single Bowl';
    }
    return '';
}
window.getProductSubSubCategory = getProductSubSubCategory;

const DEFAULT_CATEGORIES = ["Sanitary Ware", "Kitchen Sinks", "Vanity Cabinets & Mirrors", "Drain Covers & Accessories"];

function normalizeCategoryName(catName) {
    if (!catName || catName === 'all') return 'all';
    const trimmed = String(catName).trim();
    const available = (typeof state !== 'undefined' && state && Array.isArray(state.categories) && state.categories.length > 0)
        ? state.categories
        : DEFAULT_CATEGORIES;
    
    // 1. Exact match in available categories
    const exact = available.find(c => c && c.trim().toLowerCase() === trimmed.toLowerCase());
    if (exact) return exact;

    // 2. Known alias mappings
    const lower = trimmed.toLowerCase();
    if (lower.includes('ceramic') || lower.includes('sanitary')) {
        const sw = available.find(c => c && c.toLowerCase().includes('sanitary'));
        if (sw) return sw;
    }
    if (lower.includes('sink')) {
        const ks = available.find(c => c && c.toLowerCase().includes('sink'));
        if (ks) return ks;
    }
    if (lower.includes('vanity') || lower.includes('mirror')) {
        const vm = available.find(c => c && c.toLowerCase().includes('vanity'));
        if (vm) return vm;
    }
    if (lower.includes('drain') || lower.includes('cover')) {
        const dc = available.find(c => c && c.toLowerCase().includes('drain'));
        if (dc) return dc;
    }

    return trimmed;
}
window.normalizeCategoryName = normalizeCategoryName;

function isProductInCategory(product, targetCat) {
    if (!product || !targetCat || targetCat === 'all') return true;
    const pCat = String(product.category || '').trim();
    const tCat = String(targetCat).trim();
    if (pCat === tCat) return true;
    if (normalizeCategoryName(pCat) === normalizeCategoryName(tCat)) return true;
    const pLow = pCat.toLowerCase();
    const tLow = tCat.toLowerCase();
    if ((pLow.includes('sanitary') || pLow.includes('ceramic')) && (tLow.includes('sanitary') || tLow.includes('ceramic'))) return true;
    if (pLow.includes('sink') && tLow.includes('sink')) return true;
    if (pLow.includes('vanity') && tLow.includes('vanity')) return true;
    if (pLow.includes('drain') && tLow.includes('drain')) return true;
    return false;
}
window.isProductInCategory = isProductInCategory;

function sortProductsBySubcategoryAndOrder(products, categoryName) {
    if (!products || !Array.isArray(products)) return [];
    const tree = (typeof state !== 'undefined' && state && state.categoryTree && Object.keys(state.categoryTree).length > 0)
        ? state.categoryTree
        : DEFAULT_CATEGORY_TREE;

    const getSubCatIndex = (p) => {
        const cat = p.category || categoryName || '';
        const normCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(cat) : cat;
        const subCats = tree[cat] || tree[normCat] || (DEFAULT_CATEGORY_TREE && (DEFAULT_CATEGORY_TREE[normCat] || DEFAULT_CATEGORY_TREE[cat])) || [];
        const sc = p.subcategory || p.subCategory || '';
        if (!sc) return 9999;
        const idx = subCats.findIndex(s => s && s.trim().toLowerCase() === sc.trim().toLowerCase());
        return idx === -1 ? 9999 : idx;
    };

    const getSubSubCatIndex = (p) => {
        const cat = p.category || categoryName || '';
        const sc = p.subcategory || p.subCategory || '';
        const subSubCats = (typeof getSubSubCategories === 'function') ? getSubSubCategories(cat, sc) : [];
        if (!subSubCats || subSubCats.length === 0) return 0;
        const ssc = (typeof getProductSubSubCategory === 'function') ? getProductSubSubCategory(p) : (p.subSubCategory || p.bowlType || '');
        if (!ssc) return 9999;
        const idx = subSubCats.findIndex(s => s && s.trim().toLowerCase() === ssc.trim().toLowerCase());
        return idx === -1 ? 9999 : idx;
    };

    const getDisplayOrder = (p) => {
        const num = parseInt(p.displayOrder, 10);
        return isNaN(num) ? 9999 : num;
    };

    return [...products].sort((a, b) => {
        // If sorting across multiple categories, sort by category order first
        if (!categoryName || categoryName === 'all') {
            const catA = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(a.category) : (a.category || '');
            const catB = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(b.category) : (b.category || '');
            if (catA !== catB) {
                const available = (typeof state !== 'undefined' && state && state.categories) ? state.categories : DEFAULT_CATEGORIES;
                const cIdxA = available.indexOf(catA);
                const cIdxB = available.indexOf(catB);
                const finalCIdxA = cIdxA === -1 ? 9999 : cIdxA;
                const finalCIdxB = cIdxB === -1 ? 9999 : cIdxB;
                if (finalCIdxA !== finalCIdxB) return finalCIdxA - finalCIdxB;
            }
        }

        // 1. Sort by Subcategory order (as set in Category Manager)
        const subIdxA = getSubCatIndex(a);
        const subIdxB = getSubCatIndex(b);
        if (subIdxA !== subIdxB) return subIdxA - subIdxB;

        // 2. Sort by Sub-Subcategory order (e.g. Single Bowl, then Double Bowl)
        const subSubIdxA = getSubSubCatIndex(a);
        const subSubIdxB = getSubSubCatIndex(b);
        if (subSubIdxA !== subSubIdxB) return subSubIdxA - subSubIdxB;

        // 3. Sort by Product displayOrder within that sub-subcategory
        const ordA = getDisplayOrder(a);
        const ordB = getDisplayOrder(b);
        if (ordA !== ordB) return ordA - ordB;

        // 4. Fallback: Model name
        return (a.model || '').localeCompare(b.model || '');
    });
}
window.sortProductsBySubcategoryAndOrder = sortProductsBySubcategoryAndOrder;

const DEFAULT_PRODUCTS = [
    { id: "prod-1", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "ONE PIECE", grade: "ROK", material: "Vitreous China", colour: "White", price: 1950, billRate: 550, weight: 38, stock: 100, displayOrder: 10, isHot: true },
    { id: "prod-2", category: "Ceramic Sanitary Ware", subcategory: "Wall Hung Closet", model: "Wall Hung", grade: "ROK", material: "Vitreous China", colour: "White", price: 680, billRate: 100, weight: 15, stock: 120, displayOrder: 20, isHot: false },
    { id: "prod-3", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "717-Amaze S-9\",P-7\"", grade: "Premium", material: "Vitreous China", colour: "White", price: 2000, billRate: 500, weight: 15, stock: 80, displayOrder: 30, isHot: false },
    { id: "prod-4", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "719-Volvo S-9\",P-7\"", grade: "Premium", material: "Vitreous China", colour: "White", price: 2000, billRate: 500, weight: 15, stock: 85, displayOrder: 40, isHot: false },
    { id: "prod-5", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "701-Alaska S-9\",S-12\",P-7\"", grade: "Premium", material: "Vitreous China", colour: "White", price: 1900, billRate: 500, weight: 15, stock: 90, displayOrder: 50, isHot: false },
    { id: "prod-5-std", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "701-Alaska S-9\",S-12\",P-7\"", grade: "STD", material: "Vitreous China", colour: "White", price: 1450, billRate: 400, weight: 15, stock: 75, displayOrder: 52, isHot: false },
    { id: "prod-5-com", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "701-Alaska S-9\",S-12\",P-7\"", grade: "Commercial", material: "Vitreous China", colour: "White", price: 1250, billRate: 350, weight: 15, stock: 60, displayOrder: 54, isHot: false },
    { id: "prod-6", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "721-Dero S-4\",S-9\",S-12\",P-7\"", grade: "ROK", material: "Vitreous China", colour: "White", price: 1850, billRate: 0, weight: 15, stock: 50, displayOrder: 60, isHot: false },
    { id: "prod-6-std", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "721-Dero S-4\",S-9\",S-12\",P-7\"", grade: "STD", material: "Vitreous China", colour: "White", price: 1350, billRate: 0, weight: 15, stock: 40, displayOrder: 62, isHot: false },
    { id: "prod-7", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "720-Cruz S-9\",P-7\"", grade: "ROK", material: "Vitreous China", colour: "White", price: 1900, billRate: 500, weight: 15, stock: 70, displayOrder: 70, isHot: false },
    { id: "prod-8", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "718-Orbit (Rimless) S-9\",P-7\"", grade: "Premium", material: "Vitreous China", colour: "White", price: 2000, billRate: 500, weight: 15, stock: 150, displayOrder: 80, isHot: true },
    { id: "prod-9", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "714-Venue (Tornado 4D) S-9\",S-12\"", grade: "Premium", material: "Vitreous China", colour: "White", price: 2000, billRate: 500, weight: 15, stock: 140, displayOrder: 90, isHot: true },
    { id: "prod-10", category: "Ceramic Sanitary Ware", subcategory: "One Piece Closet", model: "724-Brezza (Syphonic) S-9\"", grade: "ROK", material: "Vitreous China", colour: "White", price: 2000, billRate: 730, weight: 15, stock: 60, displayOrder: 100, isHot: false },
    { id: "prod-11", category: "Kitchen Sinks", subcategory: "Stainless Steel Sink", model: "Single Bowl 18x16", grade: "Premium", material: "304 Stainless Steel", colour: "Satin", price: 1500, billRate: 400, weight: 15, stock: 40, displayOrder: 110, isHot: false },
    { id: "prod-12", category: "Kitchen Sinks", subcategory: "Stainless Steel Sink", model: "Double Bowl 37x18", grade: "Premium", material: "304 Stainless Steel", colour: "Glossy", price: 3800, billRate: 1000, weight: 15, stock: 20, displayOrder: 120, isHot: false },
    { id: "prod-13", category: "Kitchen Sinks", subcategory: "Stainless Steel Sink", model: "Single Bowl 21x18 (Deep)", grade: "ROK", material: "202 Stainless Steel", colour: "Satin", price: 1800, billRate: 500, weight: 15, stock: 35, displayOrder: 130, isHot: false },
    { id: "prod-14", category: "Kitchen Sinks", subcategory: "Handmade 304 Sink", model: "Handmade Single Bowl 24x18", grade: "Premium", material: "Handmade 304 Steel", colour: "Matte", price: 4200, billRate: 1200, weight: 15, stock: 35, displayOrder: 140, isHot: true },
    { id: "prod-15", category: "Kitchen Sinks", subcategory: "Handmade 304 Sink", model: "Handmade Double Bowl 45x20", grade: "Premium", material: "Handmade 304 Steel", colour: "Matte", price: 8500, billRate: 2500, weight: 15, stock: 15, displayOrder: 150, isHot: false },
    { id: "prod-16", category: "Kitchen Sinks", subcategory: "Handmade 304 Sink", model: "Handmade Apron Single 30x18", grade: "Premium", material: "Handmade 304 Steel", colour: "Matte Black", price: 6500, billRate: 2000, weight: 15, stock: 10, displayOrder: 160, isHot: false },
    { id: "prod-25", category: "Kitchen Sinks", subcategory: "Quartz Granite Sink", model: "Quartz Single Bowl 21x18", grade: "Premium", material: "Quartz Granite", colour: "Metallic Black", price: 5500, billRate: 1500, weight: 15, stock: 25, displayOrder: 170, isHot: true },
    { id: "prod-26", category: "Kitchen Sinks", subcategory: "Quartz Granite Sink", model: "Quartz Double Bowl 36x18", grade: "Premium", material: "Quartz Granite", colour: "White Pearl", price: 11000, billRate: 3000, weight: 12, stock: 12, displayOrder: 180, isHot: false },
    { id: "prod-27", category: "Kitchen Sinks", subcategory: "Quartz Granite Sink", model: "Quartz Single Bowl 24x20", grade: "Premium", material: "Quartz Granite", colour: "Sandy Beige", price: 7200, billRate: 2000, weight: 15, stock: 18, displayOrder: 190, isHot: false },
    { id: "prod-17", category: "Ceramic Sanitary Ware", subcategory: "Table Top Basin", finishType: "Designer Art", model: "Table Top Basin Round", grade: "Premium", material: "Vitreous China", colour: "Matte Black", price: 2500, billRate: 800, weight: 15, stock: 50, displayOrder: 200, isHot: true },
    { id: "prod-18", category: "Ceramic Sanitary Ware", subcategory: "Table Top Basin", finishType: "White & Gold", model: "Table Top Basin Oval", grade: "Premium", material: "Vitreous China", colour: "White & Gold", price: 3200, billRate: 1000, weight: 15, stock: 45, displayOrder: 210, isHot: false },
    { id: "prod-19", category: "Ceramic Sanitary Ware", subcategory: "Table Top Basin", finishType: "Marble Look", model: "Table Top Marble Look", grade: "Premium", material: "Vitreous China", colour: "Marble White", price: 4000, billRate: 1200, weight: 15, stock: 30, displayOrder: 220, isHot: false },
    { id: "prod-20", category: "Vanity Cabinets & Mirrors", subcategory: "PVC Vanity Cabinets", model: "Luxury Cabinet Vanity 600mm", grade: "Premium", material: "Waterproof PVC", colour: "Grey Slate", price: 12500, billRate: 4000, weight: 15, stock: 10, displayOrder: 230, isHot: true },
    { id: "prod-21", category: "Vanity Cabinets & Mirrors", subcategory: "PVC Vanity Cabinets", model: "Premium Cabinet Vanity 800mm", grade: "Premium", material: "Waterproof PVC", colour: "Blue Pastel", price: 16500, billRate: 5000, weight: 15, stock: 8, displayOrder: 240, isHot: false },
    { id: "prod-22", category: "Drain Covers & Accessories", subcategory: "Manhole Drain Covers", model: "FRP Cover 12x12", grade: "ROK", material: "Heavy Duty FRP", colour: "Black", price: 650, billRate: 200, weight: 15, stock: 100, displayOrder: 250, isHot: false },
    { id: "prod-23", category: "Drain Covers & Accessories", subcategory: "Manhole Drain Covers", model: "FRP Cover 18x18", grade: "ROK", material: "Heavy Duty FRP", colour: "Grey", price: 1200, billRate: 350, weight: 15, stock: 80, displayOrder: 260, isHot: false },
    { id: "prod-24", category: "Drain Covers & Accessories", subcategory: "Manhole Drain Covers", model: "FRP Cover 24x24", grade: "ROK", material: "Heavy Duty FRP", colour: "Grey", price: 1800, billRate: 500, weight: 15, stock: 60, displayOrder: 270, isHot: false },
    { id: "prod-28", category: "Drain Covers & Accessories", subcategory: "CP Fittings & Couplings", model: "Hydraulic Slim Seat Cover", grade: "Premium", material: "Heavy Virgin PP", colour: "White", price: 240, billRate: 60, weight: 1.5, stock: 200, displayOrder: 280, isHot: true, packagingType: "dual", boxQty: 20, boxPrice: 195, boxBillRate: 50 },
    { id: "prod-29", category: "Drain Covers & Accessories", subcategory: "CP Fittings & Couplings", model: "Soft Close Seat Cover Standard", grade: "ROK", material: "Standard PP", colour: "White", price: 200, billRate: 50, weight: 1.2, stock: 300, displayOrder: 290, isHot: false, packagingType: "dual", boxQty: 20, boxPrice: 165, boxBillRate: 40 }
];

const DEFAULT_MERCHANTS = [
    {
        id: "merch-1",
        uid: "MEH811",
        name: "Mehta Traders",
        ownerName: "Haresh Mehta",
        address: "Morbi Road, Rajkot, Gujarat",
        city: "Rajkot",
        pincode: "360001",
        phone: "919876543210",
        callingPhone: "9876543210",
        gst: "24AAACM1234A1Z5",
        pin: "123456",
        creditDays: 30,
        allowedGrades: ["Premium", "ROK"],
        globalDiscount: -10,
        specialRates: {
            "prod-1": { price: 1800, billRate: 500 },
            "prod-11": { price: 1400, billRate: 380 }
        }
    },
    {
        id: "merch-2",
        uid: "PAT512",
        name: "Patel Sanitary Mart",
        ownerName: "Ketan Patel",
        address: "GIDC, Ahmedabad, Gujarat",
        city: "Ahmedabad",
        pincode: "382445",
        phone: "919876543211",
        callingPhone: "9876543211",
        gst: "24AAPCP5678B2Z1",
        pin: "567890",
        creditDays: 45,
        allowedGrades: ["Premium", "ROK", "STD"],
        globalDiscount: 0,
        specialRates: {}
    },
    {
        id: "merch-3",
        uid: "GAN903",
        name: "Shree Ganesh Ceramics",
        ownerName: "Ghanshyambhai",
        address: "Varachha Main Road, Surat, Gujarat",
        city: "Surat",
        pincode: "395006",
        phone: "919876543212",
        callingPhone: "9876543212",
        gst: "24AABCS9988C1Z9",
        pin: "112233",
        creditDays: 30,
        allowedGrades: ["Premium", "ROK", "STD", "Commercial"],
        globalDiscount: -5,
        specialRates: {}
    },
    {
        id: "merch-4",
        uid: "KRI404",
        name: "Krishna Bath Gallery",
        ownerName: "Rajeshbhai Krishna",
        address: "Sayajigunj, Vadodara, Gujarat",
        city: "Vadodara",
        pincode: "390005",
        phone: "919876543213",
        callingPhone: "9876543213",
        gst: "24AAECK4433D1Z0",
        pin: "3344",
        creditDays: 15,
        allowedGrades: ["Premium"],
        globalDiscount: 5,
        specialRates: {}
    }
];

const DEFAULT_FIREBASE_CONFIG = {
    apiKey: "AIzaSyBFDl4KVuUfFAVRWqzTVqjs4EG-BpzTZH0",
    authDomain: "rabbitbathware-d9d1b.firebaseapp.com",
    databaseURL: "https://rabbitbathware-d9d1b-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "rabbitbathware-d9d1b",
    storageBucket: "rabbitbathware-d9d1b.firebasestorage.app",
    messagingSenderId: "589259338882",
    appId: "1:589259338882:web:ec25ce7838b6e67a62f09b",
    measurementId: "G-3TEHE9CGMZ"
};
window.DEFAULT_FIREBASE_CONFIG = DEFAULT_FIREBASE_CONFIG;

const DEFAULT_SETTINGS = {
    adminWA: "919876543210",
    gstRate: 18,
    companyName: "Shree Ram Bathware",
    currencySymbol: "\u20B9",
    allAsPerOrder: false,
    masterAdminPwd: "2628",
    adminPwd: "2628",
    staffPwd: "1122",
    ownerPhone: "919876543210",
    masterRecoveryKey: "RABBIT-OWNER-9999",
    firebaseConfigJSON: JSON.stringify(DEFAULT_FIREBASE_CONFIG)
};

// ---- SHARED STATE ----
let state = {
    categories: [...DEFAULT_CATEGORIES],
    categoryTree: { ...DEFAULT_CATEGORY_TREE },
    categoryMeta: {},
    products: [...DEFAULT_PRODUCTS],
    merchants: [...DEFAULT_MERCHANTS],
    orders: [],
    ledger: [],
    settings: { ...DEFAULT_SETTINGS },
    homeBanners: [...DEFAULT_HOME_BANNERS],
    homeCategoryCards: [...DEFAULT_HOME_CATEGORY_CARDS],
    dealerRequests: [],
    otpRequests: []
};

// Generate a random merchant ID if needed
function generateMerchantUID(m) {
    const name = m.name || 'MER';
    const namePrefix = name.trim().slice(0, 3).toUpperCase();
    return namePrefix + Math.floor(100 + Math.random() * 900).toString();
}

// Helper functions for Public/Private Category Visibility
function isCategoryPublic(catName) {
    if (!state.categoryMeta || !state.categoryMeta[catName]) return true; // Default public
    return state.categoryMeta[catName].isPublic !== false;
}

function isCategoryVisibleToMerchant(catName, merchant) {
    // 1. Public / Mandatory Category -> Visible to EVERYONE (Guests & All Merchants)
    if (isCategoryPublic(catName)) return true;

    // 2. Private Category -> Requires Dealer Login and Merchant Authorization
    if (!merchant) return false; // Guest cannot see private categories

    const allowed = merchant.allowedPrivateCategories || [];
    return allowed.includes(catName);
}

function canMerchantViewOffers(merchant) {
    if (!merchant) return false;
    return merchant.allowOffers === true;
}

// State Loading and Initialization
let _firebaseInitialized = false;
let _firebaseListenerAttached = false;
let _hasLoadedFromCloud = false;
let _isSyncingFromRemote = false;
let _hasLoadedFromIDB = false;
let _awaitingInitialSync = false;
let _pendingCloudSections = new Set();
let _pendingAtomicOrders = new Map();
let _pendingAtomicProducts = new Map();
let _productFirebaseKeys = new Map();
let _firebaseConnected = (typeof navigator !== 'undefined' && navigator.onLine !== false);
let _offlineSyncQueue = [];
let _queuedDeletedProductIds = new Set();
let _isFlushingOfflineQueue = false;
let _offlineQueueLoadedPromise = null;
let _networkListenersAttached = false;

function getPortalRole() {
    if (typeof window === 'undefined') return 'dealer';
    const path = (window.location.pathname || '').toLowerCase();
    const title = (document.title || '').toLowerCase();
    if (path.includes('master_admin.html') || title.includes('master admin') || window.IS_MASTER_ADMIN === true) return 'master_admin';
    if (path.includes('staff.html') || title.includes('staff')) return 'staff';
    if (path.includes('admin.html') || title.includes('admin')) return 'admin';
    return 'dealer';
}
window.getPortalRole = getPortalRole;

function isDealerPortal() {
    return getPortalRole() === 'dealer';
}
window.isDealerPortal = isDealerPortal;

// IndexedDB Persistent Local Cache (500MB+ capacity, bypasses 5MB localStorage limit)
const BMS_IDB_NAME = 'RabbitBathwareDB';
const BMS_IDB_VERSION = 2;
const BMS_IDB_STORE = 'bms_cache';
const BMS_HANDLES_STORE = 'bms_handles';
const BMS_SNAPSHOTS_STORE = 'bms_snapshots';
const BMS_IDB_KEY = 'bms_state';
const BMS_OFFLINE_QUEUE_KEY = 'bms_offline_queue';
const BMS_BACKUP_DIR_HANDLE_KEY = 'backup_dir_handle';

let _bmsIdbPromise = null;
let _idbSaveTimer = null;
let _idbPendingState = null;

function openBmsIDB() {
    if (_bmsIdbPromise) return _bmsIdbPromise;
    _bmsIdbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
            reject(new Error('IndexedDB unsupported'));
            return;
        }
        const req = indexedDB.open(BMS_IDB_NAME, BMS_IDB_VERSION);
        req.onupgradeneeded = (ev) => {
            const db = ev.target.result;
            if (!db.objectStoreNames.contains(BMS_IDB_STORE)) {
                db.createObjectStore(BMS_IDB_STORE);
            }
            if (!db.objectStoreNames.contains(BMS_HANDLES_STORE)) {
                db.createObjectStore(BMS_HANDLES_STORE);
            }
            if (!db.objectStoreNames.contains(BMS_SNAPSHOTS_STORE)) {
                db.createObjectStore(BMS_SNAPSHOTS_STORE, { keyPath: 'id' });
            }
        };
        req.onsuccess = (ev) => {
            const db = ev.target.result;
            db.onclose = () => { _bmsIdbPromise = null; };
            db.onversionchange = () => { try { db.close(); } catch (e) {} _bmsIdbPromise = null; };
            resolve(db);
        };
        req.onerror = (ev) => {
            _bmsIdbPromise = null;
            reject(ev.target.error);
        };
    });
    return _bmsIdbPromise;
}

function _writeStateToIDBNow(stateObj) {
    if (!stateObj) return Promise.resolve(false);
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(BMS_IDB_STORE, 'readwrite');
                const store = tx.objectStore(BMS_IDB_STORE);
                try {
                    store.put(stateObj, BMS_IDB_KEY);
                } catch (cloneErr) {
                    const clone = JSON.parse(JSON.stringify(stateObj));
                    store.put(clone, BMS_IDB_KEY);
                }
                tx.oncomplete = () => {
                    try {
                        localStorage.removeItem('bms_state');
                        localStorage.setItem('bms_state_idb_ts', String(Date.now()));
                    } catch (err) {}
                    resolve(true);
                };
                tx.onerror = () => resolve(false);
            } catch (e) {
                _bmsIdbPromise = null;
                resolve(false);
            }
        });
    }).catch(() => false);
}

function saveStateToIDB(stateObj, immediate = false) {
    if (!stateObj) return Promise.resolve(false);
    _idbPendingState = stateObj;
    if (immediate) {
        if (_idbSaveTimer) { clearTimeout(_idbSaveTimer); _idbSaveTimer = null; }
        const pending = _idbPendingState;
        _idbPendingState = null;
        return _writeStateToIDBNow(pending);
    }
    if (_idbSaveTimer) clearTimeout(_idbSaveTimer);
    return new Promise((resolve) => {
        _idbSaveTimer = setTimeout(() => {
            _idbSaveTimer = null;
            const pending = _idbPendingState;
            _idbPendingState = null;
            _writeStateToIDBNow(pending).then(resolve);
        }, 320);
    });
}
window.saveStateToIDB = saveStateToIDB;

if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', () => {
        if (_idbPendingState) {
            if (_idbSaveTimer) { clearTimeout(_idbSaveTimer); _idbSaveTimer = null; }
            const pending = _idbPendingState;
            _idbPendingState = null;
            _writeStateToIDBNow(pending);
        }
    });
}

// ============================================================
// AUTOMATIC OFFLINE PC FOLDER BACKUP & ROLLING SNAPSHOTS (v5.1.6)
// ============================================================
let _lastRollingSnapshotTs = 0;
let _autoFolderBackupTimer = null;
let _isWritingFolderBackup = false;

function getSavedBackupDirHandle() {
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                if (!db.objectStoreNames.contains(BMS_HANDLES_STORE)) return resolve(null);
                const tx = db.transaction(BMS_HANDLES_STORE, 'readonly');
                const req = tx.objectStore(BMS_HANDLES_STORE).get(BMS_BACKUP_DIR_HANDLE_KEY);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch (e) { resolve(null); }
        });
    }).catch(() => null);
}
window.getSavedBackupDirHandle = getSavedBackupDirHandle;

function setSavedBackupDirHandle(dirHandle) {
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(BMS_HANDLES_STORE, 'readwrite');
                tx.objectStore(BMS_HANDLES_STORE).put(dirHandle, BMS_BACKUP_DIR_HANDLE_KEY);
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) { resolve(false); }
        });
    }).catch(() => false);
}
window.setSavedBackupDirHandle = setSavedBackupDirHandle;

function clearSavedBackupDirHandle() {
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(BMS_HANDLES_STORE, 'readwrite');
                tx.objectStore(BMS_HANDLES_STORE).delete(BMS_BACKUP_DIR_HANDLE_KEY);
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) { resolve(false); }
        });
    }).catch(() => false);
}
window.clearSavedBackupDirHandle = clearSavedBackupDirHandle;

async function verifyBackupFolderPermission(dirHandle, promptUser = false) {
    if (!dirHandle) return 'missing';
    try {
        const opts = { mode: 'readwrite' };
        let perm = await dirHandle.queryPermission(opts);
        if (perm === 'granted') return 'granted';
        if (promptUser && typeof dirHandle.requestPermission === 'function') {
            perm = await dirHandle.requestPermission(opts);
            return perm;
        }
        return perm;
    } catch (e) {
        return 'error';
    }
}
window.verifyBackupFolderPermission = verifyBackupFolderPermission;

function buildBackupPayloadObject(stateObj, reason = 'auto') {
    const srcState = stateObj || state || {};
    return {
        backupMeta: {
            exportedAt: new Date().toISOString(),
            timestamp: Date.now(),
            reason: reason,
            portal: getPortalRole(),
            version: '5.1.6',
            productCount: Array.isArray(srcState.products) ? srcState.products.length : 0,
            merchantCount: Array.isArray(srcState.merchants) ? srcState.merchants.length : 0,
            orderCount: Array.isArray(srcState.orders) ? srcState.orders.length : 0,
            ledgerCount: Array.isArray(srcState.ledger) ? srcState.ledger.length : 0
        },
        state: srcState
    };
}
window.buildBackupPayloadObject = buildBackupPayloadObject;

async function writeStateBackupToFolder(dirHandle, stateObj = null, includeDaily = true, reason = 'auto') {
    if (!dirHandle || _isWritingFolderBackup) return { ok: false, status: 'busy' };
    const perm = await verifyBackupFolderPermission(dirHandle, false);
    if (perm !== 'granted') return { ok: false, status: perm };

    const targetState = stateObj || state;
    if (!targetState || !Array.isArray(targetState.products)) return { ok: false, status: 'empty_state' };

    _isWritingFolderBackup = true;
    try {
        const payload = buildBackupPayloadObject(targetState, reason);
        const jsonStr = JSON.stringify(payload, null, 2);

        const writeOneFile = async (filename) => {
            const fh = await dirHandle.getFileHandle(filename, { create: true });
            const writable = await fh.createWritable();
            await writable.write(jsonStr);
            await writable.close();
        };

        await writeOneFile('RABBIT_LATEST_BACKUP.json');
        if (includeDaily) {
            const now = new Date();
            const yyyy = now.getFullYear();
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            await writeOneFile(`RABBIT_DAILY_${yyyy}-${mm}-${dd}.json`);
        }

        const ts = Date.now();
        try {
            localStorage.setItem('bms_last_folder_backup_ts', String(ts));
            localStorage.setItem('bms_last_folder_backup_name', dirHandle.name || 'Backup Folder');
        } catch (e) {}
        if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('bms_backup_status', { detail: { ok: true, ts, folderName: dirHandle.name || 'Selected Folder' } }));
        }
        return { ok: true, ts, folderName: dirHandle.name || 'Selected Folder' };
    } catch (err) {
        console.warn("Folder auto-backup write error:", err);
        return { ok: false, status: 'error', error: err && err.message ? err.message : String(err) };
    } finally {
        _isWritingFolderBackup = false;
    }
}
window.writeStateBackupToFolder = writeStateBackupToFolder;

function saveLocalRollingSnapshot(reason = 'auto', force = false) {
    const role = getPortalRole();
    if (role !== 'admin' && role !== 'master_admin') return Promise.resolve(false);
    if (!state || !Array.isArray(state.products) || state.products.length === 0) return Promise.resolve(false);

    const now = Date.now();
    if (!force && (now - _lastRollingSnapshotTs) < 180000) {
        return Promise.resolve(false);
    }
    _lastRollingSnapshotTs = now;

    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                if (!db.objectStoreNames.contains(BMS_SNAPSHOTS_STORE)) return resolve(false);
                const snapEntry = {
                    id: 'snap-' + now,
                    ts: now,
                    reason: reason,
                    productCount: (state.products || []).length,
                    merchantCount: (state.merchants || []).length,
                    orderCount: (state.orders || []).length,
                    ledgerCount: (state.ledger || []).length,
                    state: state
                };
                const tx = db.transaction(BMS_SNAPSHOTS_STORE, 'readwrite');
                const store = tx.objectStore(BMS_SNAPSHOTS_STORE);
                try {
                    store.put(snapEntry);
                } catch (cloneErr) {
                    store.put(JSON.parse(JSON.stringify(snapEntry)));
                }
                const getAllReq = store.getAll();
                getAllReq.onsuccess = () => {
                    const all = (getAllReq.result || []).sort((a, b) => (b.ts || 0) - (a.ts || 0));
                    if (all.length > 5) {
                        all.slice(5).forEach(old => {
                            if (old && old.id) store.delete(old.id);
                        });
                    }
                };
                tx.oncomplete = () => {
                    if (typeof window !== 'undefined') {
                        window.dispatchEvent(new CustomEvent('bms_backup_status', { detail: { snapshotSaved: true, ts: now } }));
                    }
                    resolve(true);
                };
                tx.onerror = () => resolve(false);
            } catch (e) { resolve(false); }
        });
    }).catch(() => false);
}
window.saveLocalRollingSnapshot = saveLocalRollingSnapshot;

function listLocalSnapshots() {
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                if (!db.objectStoreNames.contains(BMS_SNAPSHOTS_STORE)) return resolve([]);
                const tx = db.transaction(BMS_SNAPSHOTS_STORE, 'readonly');
                const req = tx.objectStore(BMS_SNAPSHOTS_STORE).getAll();
                req.onsuccess = () => {
                    const list = (req.result || []).map(x => ({
                        id: x.id,
                        ts: x.ts,
                        reason: x.reason || 'auto',
                        productCount: x.productCount || 0,
                        merchantCount: x.merchantCount || 0,
                        orderCount: x.orderCount || 0,
                        ledgerCount: x.ledgerCount || 0
                    })).sort((a, b) => (b.ts || 0) - (a.ts || 0));
                    resolve(list);
                };
                req.onerror = () => resolve([]);
            } catch (e) { resolve([]); }
        });
    }).catch(() => []);
}
window.listLocalSnapshots = listLocalSnapshots;

function getLocalSnapshotById(snapId) {
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                if (!db.objectStoreNames.contains(BMS_SNAPSHOTS_STORE)) return resolve(null);
                const tx = db.transaction(BMS_SNAPSHOTS_STORE, 'readonly');
                const req = tx.objectStore(BMS_SNAPSHOTS_STORE).get(snapId);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch (e) { resolve(null); }
        });
    }).catch(() => null);
}
window.getLocalSnapshotById = getLocalSnapshotById;

function triggerAutoPcBackup(reason = 'auto', immediate = false) {
    const role = getPortalRole();
    if (role !== 'admin' && role !== 'master_admin') return;
    if (!state || !Array.isArray(state.products) || state.products.length === 0) return;

    const runBackup = async () => {
        await saveLocalRollingSnapshot(reason, immediate || reason === 'cloud_sync');
        const dirHandle = await getSavedBackupDirHandle();
        if (dirHandle) {
            await writeStateBackupToFolder(dirHandle, state, true, reason);
        }
    };

    if (immediate) {
        if (_autoFolderBackupTimer) { clearTimeout(_autoFolderBackupTimer); _autoFolderBackupTimer = null; }
        runBackup();
        return;
    }
    if (_autoFolderBackupTimer) clearTimeout(_autoFolderBackupTimer);
    _autoFolderBackupTimer = setTimeout(() => {
        _autoFolderBackupTimer = null;
        runBackup();
    }, 3500);
}
window.triggerAutoPcBackup = triggerAutoPcBackup;

function loadStateFromIDB() {
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(BMS_IDB_STORE, 'readonly');
                const store = tx.objectStore(BMS_IDB_STORE);
                const req = store.get(BMS_IDB_KEY);
                req.onsuccess = () => resolve(req.result || null);
                req.onerror = () => resolve(null);
            } catch (e) {
                resolve(null);
            }
        });
    }).catch(() => null);
}
window.loadStateFromIDB = loadStateFromIDB;

function saveOfflineQueueToIDB() {
    if (isDealerPortal()) return Promise.resolve(false);
    return openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                const clone = JSON.parse(JSON.stringify(_offlineSyncQueue || []));
                const tx = db.transaction(BMS_IDB_STORE, 'readwrite');
                const store = tx.objectStore(BMS_IDB_STORE);
                store.put(clone, BMS_OFFLINE_QUEUE_KEY);
                tx.oncomplete = () => resolve(true);
                tx.onerror = () => resolve(false);
            } catch (e) {
                resolve(false);
            }
        });
    }).catch(() => false);
}

function hydrateQueuedProductGuards() {
    _queuedDeletedProductIds.clear();
    (_offlineSyncQueue || []).forEach(op => {
        if (!op) return;
        if (op.type === 'save_product' && op.prodId && op.payload) {
            _pendingAtomicProducts.set(op.prodId, { prod: op.payload, ts: op.ts || Date.now() });
        } else if (op.type === 'delete_product' && op.prodId) {
            _queuedDeletedProductIds.add(op.prodId);
            _pendingAtomicProducts.delete(op.prodId);
        }
    });
    if ((_offlineSyncQueue || []).length > 0) {
        const role = getPortalRole();
        if (role === 'admin' || role === 'master_admin') {
            _localAdminWriteOccurred = true;
        }
    }
}

function loadOfflineQueueFromIDB() {
    if (_offlineQueueLoadedPromise) return _offlineQueueLoadedPromise;
    if (isDealerPortal()) {
        _offlineQueueLoadedPromise = Promise.resolve([]);
        return _offlineQueueLoadedPromise;
    }
    _offlineQueueLoadedPromise = openBmsIDB().then(db => {
        return new Promise((resolve) => {
            try {
                const tx = db.transaction(BMS_IDB_STORE, 'readonly');
                const store = tx.objectStore(BMS_IDB_STORE);
                const req = store.get(BMS_OFFLINE_QUEUE_KEY);
                req.onsuccess = () => {
                    const list = Array.isArray(req.result) ? req.result.filter(Boolean) : [];
                    // Merge any ops already queued during synchronous boot before IDB resolved
                    if (_offlineSyncQueue.length > 0) {
                        const existingIds = new Set(_offlineSyncQueue.map(x => x && x.opId));
                        list.forEach(oldOp => {
                            if (oldOp && !existingIds.has(oldOp.opId)) {
                                _offlineSyncQueue.unshift(oldOp);
                            }
                        });
                    } else {
                        _offlineSyncQueue = list;
                    }
                    hydrateQueuedProductGuards();
                    updateOfflineSyncIndicator();
                    resolve(_offlineSyncQueue);
                };
                req.onerror = () => resolve(_offlineSyncQueue);
            } catch (e) {
                resolve(_offlineSyncQueue);
            }
        });
    }).catch(() => _offlineSyncQueue);
    return _offlineQueueLoadedPromise;
}

function _runWithTimeout(promise, ms = 4000) {
    return new Promise((resolve, reject) => {
        let done = false;
        const timer = setTimeout(() => {
            if (!done) {
                done = true;
                reject(new Error('CLOUD_TIMEOUT'));
            }
        }, ms);
        Promise.resolve(promise).then(val => {
            if (!done) { done = true; clearTimeout(timer); resolve(val); }
        }).catch(err => {
            if (!done) { done = true; clearTimeout(timer); reject(err); }
        });
    });
}

function enqueueOfflineOp(op) {
    if (!op || !op.type || isDealerPortal()) return;
    const role = getPortalRole();
    if (role !== 'admin' && role !== 'master_admin') return;

    const entry = {
        opId: 'op-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
        type: op.type,
        prodId: op.prodId || null,
        payload: op.payload ? JSON.parse(JSON.stringify(op.payload)) : {},
        ts: op.ts || Date.now()
    };

    if (entry.prodId && (entry.type === 'save_product' || entry.type === 'delete_product')) {
        _offlineSyncQueue = _offlineSyncQueue.filter(q => !(q && q.prodId === entry.prodId));
        _offlineSyncQueue.push(entry);
    } else if (entry.prodId && entry.type === 'patch_product') {
        const existingSave = _offlineSyncQueue.find(q => q && q.prodId === entry.prodId && q.type === 'save_product');
        const existingPatch = _offlineSyncQueue.find(q => q && q.prodId === entry.prodId && q.type === 'patch_product');
        if (existingSave && existingSave.payload) {
            Object.assign(existingSave.payload, entry.payload);
            existingSave.ts = entry.ts;
        } else if (existingPatch && existingPatch.payload) {
            Object.assign(existingPatch.payload, entry.payload);
            existingPatch.ts = entry.ts;
        } else {
            _offlineSyncQueue.push(entry);
        }
    } else if (entry.type === 'save_sections') {
        const secs = (entry.payload && Array.isArray(entry.payload.sections)) ? entry.payload.sections : [];
        const newData = (entry.payload && entry.payload.sectionData && typeof entry.payload.sectionData === 'object') ? entry.payload.sectionData : {};
        const existingSecOp = _offlineSyncQueue.find(q => q && q.type === 'save_sections');
        if (existingSecOp) {
            const oldSecs = (existingSecOp.payload && Array.isArray(existingSecOp.payload.sections)) ? existingSecOp.payload.sections : [];
            const oldData = (existingSecOp.payload && existingSecOp.payload.sectionData && typeof existingSecOp.payload.sectionData === 'object') ? existingSecOp.payload.sectionData : {};
            const mergedData = Object.assign({}, oldData, newData);
            if (oldSecs.length === 0 || secs.length === 0) {
                existingSecOp.payload = { sections: [], sectionData: mergedData };
            } else {
                existingSecOp.payload = { sections: Array.from(new Set([...oldSecs, ...secs])), sectionData: mergedData };
            }
            existingSecOp.ts = entry.ts;
        } else {
            _offlineSyncQueue.push(entry);
        }
    } else {
        _offlineSyncQueue.push(entry);
    }

    hydrateQueuedProductGuards();
    saveOfflineQueueToIDB();
    updateOfflineSyncIndicator();
}

function removeOfflineProductOp(prodId) {
    if (!prodId) return;
    const before = _offlineSyncQueue.length;
    _offlineSyncQueue = _offlineSyncQueue.filter(q => !(q && q.prodId === prodId));
    if (_offlineSyncQueue.length !== before) {
        hydrateQueuedProductGuards();
        saveOfflineQueueToIDB();
        updateOfflineSyncIndicator();
    }
}

function updateOfflineSyncIndicator() {
    if (typeof document === 'undefined') return;
    const role = getPortalRole();
    if (role !== 'admin' && role !== 'master_admin') return;

    const pendingCount = _offlineSyncQueue.length;
    const isOnline = (typeof navigator === 'undefined' || navigator.onLine !== false) && _firebaseConnected;

    const sidebarStatus = document.querySelector('.sidebar-footer .status-indicator');
    if (sidebarStatus) {
        if (_isFlushingOfflineQueue) {
            sidebarStatus.innerHTML = `<span class="dot" style="background:#3b82f6;"></span> Syncing (${pendingCount})...`;
        } else if (pendingCount > 0) {
            sidebarStatus.innerHTML = `<span class="dot" style="background:#f59e0b;"></span> ${pendingCount} Pending Sync`;
        } else if (isOnline) {
            sidebarStatus.innerHTML = `<span class="dot green"></span> Live Synced`;
        } else {
            sidebarStatus.innerHTML = `<span class="dot" style="background:#ef4444;"></span> Offline Ready`;
        }
    }

    const appEl = document.getElementById('main-app-container');
    if (!appEl) return;

    const topActions = document.querySelector('.top-nav .top-actions');
    let pill = document.getElementById('bms-sync-status-pill');
    if (!pill) {
        pill = document.createElement('div');
        pill.id = 'bms-sync-status-pill';
        if (topActions) {
            topActions.insertBefore(pill, topActions.firstChild);
        } else {
            document.body.appendChild(pill);
        }
    } else if (topActions && pill.parentElement !== topActions) {
        topActions.insertBefore(pill, topActions.firstChild);
    }

    if (topActions) {
        pill.style.cssText = 'position:static; display:inline-flex; align-items:center; gap:6px; padding:0.32rem 0.7rem; border-radius:9999px; font-family:Outfit,sans-serif; font-size:0.74rem; font-weight:700; border:1px solid transparent; flex-shrink:0; white-space:nowrap; transition:all 0.2s;';
    } else {
        pill.style.cssText = 'position:fixed; bottom:14px; left:14px; z-index:9990; display:flex; align-items:center; gap:8px; padding:0.38rem 0.8rem; border-radius:9999px; font-family:Outfit,sans-serif; font-size:0.76rem; font-weight:700; box-shadow:0 4px 14px rgba(15,23,42,0.14); border:1px solid transparent; transition:all 0.2s;';
    }

    if (appEl.style.display === 'none') {
        pill.style.display = 'none';
        return;
    }
    pill.style.display = topActions ? 'inline-flex' : 'flex';

    if (_isFlushingOfflineQueue) {
        pill.style.background = '#eff6ff';
        pill.style.color = '#1d4ed8';
        pill.style.borderColor = '#93c5fd';
        pill.innerHTML = `<i class="fa-solid fa-rotate fa-spin"></i> <span>Syncing ${pendingCount} update(s)...</span>`;
    } else if (pendingCount > 0) {
        pill.style.background = '#fef3c7';
        pill.style.color = '#92400e';
        pill.style.borderColor = '#f59e0b';
        const syncBtnHtml = isOnline
            ? `<button type="button" onclick="flushOfflineSyncQueue()" style="background:#d97706; color:#fff; border:none; border-radius:999px; padding:2px 9px; font-size:0.7rem; font-weight:800; cursor:pointer;">Sync Now</button>`
            : `<span style="font-size:0.68rem; opacity:0.85;">(નેટ આવતા Sync થશે)</span>`;
        pill.innerHTML = `<i class="fa-solid fa-cloud-arrow-up"></i> <span>Offline Pending: ${pendingCount}</span> ${syncBtnHtml}`;
    } else if (!isOnline) {
        pill.style.background = '#fef2f2';
        pill.style.color = '#b91c1c';
        pill.style.borderColor = '#fca5a5';
        pill.innerHTML = `<i class="fa-solid fa-wifi"></i> <span>Offline Mode (Local Save ચાલુ)</span>`;
    } else {
        pill.style.background = '#f0fdf4';
        pill.style.color = '#15803d';
        pill.style.borderColor = '#86efac';
        pill.innerHTML = `<i class="fa-solid fa-circle-check"></i> <span>Live Cloud Synced</span>`;
    }
}
window.updateOfflineSyncIndicator = updateOfflineSyncIndicator;

async function flushOfflineSyncQueue() {
    if (isDealerPortal() || _isFlushingOfflineQueue) return false;
    const role = getPortalRole();
    if (role !== 'admin' && role !== 'master_admin') return false;

    await loadOfflineQueueFromIDB();
    if (_offlineSyncQueue.length === 0) {
        updateOfflineSyncIndicator();
        return true;
    }

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        updateOfflineSyncIndicator();
        return false;
    }
    if (!_firebaseInitialized || !window.firebaseDB) {
        if (typeof initFirebaseSync === 'function') initFirebaseSync();
    }
    if (!_firebaseInitialized || !window.firebaseDB || !_firebaseConnected) {
        updateOfflineSyncIndicator();
        return false;
    }

    _isFlushingOfflineQueue = true;
    updateOfflineSyncIndicator();
    let syncedCount = 0;

    try {
        const snapshotQueue = [..._offlineSyncQueue];
        for (const op of snapshotQueue) {
            if (!op) continue;
            if ((typeof navigator !== 'undefined' && navigator.onLine === false) || !_firebaseConnected) break;

            if (op.type === 'save_product' && op.prodId && op.payload) {
                const cleanProd = JSON.parse(JSON.stringify(op.payload));
                const fbKey = _productFirebaseKeys.get(op.prodId) || op.prodId;
                _productFirebaseKeys.set(op.prodId, fbKey);
                await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${fbKey}`).set(cleanProd), 6000);
                if (Array.isArray(state.deletedProductIds)) {
                    await _runWithTimeout(window.firebaseDB.ref("bms_state/deletedProductIds").set(JSON.parse(JSON.stringify(state.deletedProductIds))), 4000).catch(() => {});
                }
                _offlineSyncQueue = _offlineSyncQueue.filter(q => q && q.opId !== op.opId);
                syncedCount++;
                await saveOfflineQueueToIDB();
            } else if (op.type === 'patch_product' && op.prodId && op.payload) {
                const cleanPatch = JSON.parse(JSON.stringify(op.payload));
                const fbKey = _productFirebaseKeys.get(op.prodId);
                if (fbKey) {
                    await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${fbKey}`).update(cleanPatch), 5000);
                } else {
                    const p = (state.products || []).find(x => x && x.id === op.prodId);
                    if (p) {
                        const cleanProd = JSON.parse(JSON.stringify(p));
                        await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${op.prodId}`).set(cleanProd), 6000);
                        _productFirebaseKeys.set(op.prodId, op.prodId);
                    }
                }
                _offlineSyncQueue = _offlineSyncQueue.filter(q => q && q.opId !== op.opId);
                syncedCount++;
                await saveOfflineQueueToIDB();
            } else if (op.type === 'delete_product' && op.prodId) {
                await _runWithTimeout(window.firebaseDB.ref("bms_state/deletedProductIds").set(JSON.parse(JSON.stringify(state.deletedProductIds || []))), 4000);
                const fbKey = _productFirebaseKeys.get(op.prodId);
                _productFirebaseKeys.delete(op.prodId);
                if (fbKey) {
                    await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${fbKey}`).remove(), 5000);
                }
                if (fbKey !== op.prodId) {
                    window.firebaseDB.ref(`bms_state/products/${op.prodId}`).remove().catch(() => {});
                }
                _offlineSyncQueue = _offlineSyncQueue.filter(q => q && q.opId !== op.opId);
                syncedCount++;
                await saveOfflineQueueToIDB();
            } else if (op.type === 'save_sections') {
                const secs = (op.payload && Array.isArray(op.payload.sections)) ? op.payload.sections : [];
                const secData = (op.payload && op.payload.sectionData && typeof op.payload.sectionData === 'object') ? op.payload.sectionData : {};
                const explicitNonProdKeys = secs.filter(s => s && s !== 'products');
                if (explicitNonProdKeys.length > 0 && Object.keys(secData).length > 0) {
                    for (const sec of explicitNonProdKeys) {
                        const val = secData[sec] !== undefined ? secData[sec] : (state ? state[sec] : undefined);
                        if (val !== undefined) {
                            if (state) state[sec] = JSON.parse(JSON.stringify(val));
                            await _runWithTimeout(window.firebaseDB.ref(`bms_state/${sec}`).set(JSON.parse(JSON.stringify(val))), 6000);
                        }
                    }
                    if (state) saveStateToIDB(state);
                    _offlineSyncQueue = _offlineSyncQueue.filter(q => q && q.opId !== op.opId);
                    syncedCount++;
                    await saveOfflineQueueToIDB();
                } else if (_hasLoadedFromCloud) {
                    pushSectionsToFirebase(secs, true);
                    _offlineSyncQueue = _offlineSyncQueue.filter(q => q && q.opId !== op.opId);
                    syncedCount++;
                    await saveOfflineQueueToIDB();
                }
            }
        }
        if (syncedCount > 0) {
            hydrateQueuedProductGuards();
            showCloudSyncToast(`<i class="fa-solid fa-circle-check"></i> ${syncedCount} Offline ફેરફાર Live Cloud પર Sync થઈ ગયા!`, 'success');
        }
        return _offlineSyncQueue.length === 0;
    } catch (err) {
        console.warn("Offline queue flush paused (will auto-retry when connected):", err);
        return false;
    } finally {
        _isFlushingOfflineQueue = false;
        updateOfflineSyncIndicator();
    }
}
window.flushOfflineSyncQueue = flushOfflineSyncQueue;

function normalizeLoadedState(targetState) {
    if (!targetState) return;
    if (!targetState.categories || targetState.categories.length === 0) {
        targetState.categories = Object.keys(DEFAULT_CATEGORY_TREE);
    }
    if (targetState.qualityGrades && !Array.isArray(targetState.qualityGrades) && typeof targetState.qualityGrades === 'object') {
        targetState.qualityGrades = Object.values(targetState.qualityGrades).filter(Boolean);
    }
    if (!targetState.qualityGrades || !Array.isArray(targetState.qualityGrades) || targetState.qualityGrades.length === 0) {
        targetState.qualityGrades = JSON.parse(JSON.stringify(DEFAULT_QUALITY_GRADES));
    }
    if (!targetState.categoryTree || Object.keys(targetState.categoryTree).length === 0) {
        targetState.categoryTree = DEFAULT_CATEGORY_TREE;
    }
    if (!targetState.subSubCategoryTree || Object.keys(targetState.subSubCategoryTree).length === 0) {
        targetState.subSubCategoryTree = JSON.parse(JSON.stringify(DEFAULT_SUB_SUB_CATEGORY_TREE));
    }
    if (!targetState.categoryMeta) targetState.categoryMeta = {};
    if (!targetState.specTemplates || typeof targetState.specTemplates !== 'object' || Array.isArray(targetState.specTemplates)) {
        targetState.specTemplates = {};
    }
    (targetState.categories || []).forEach(c => {
        if (!targetState.categoryMeta[c]) targetState.categoryMeta[c] = { isPublic: true };
    });
    const toList = (val) => Array.isArray(val) ? val.filter(Boolean) : (val && typeof val === 'object' ? Object.values(val).filter(Boolean) : []);
    targetState.products = toList(targetState.products);
    targetState.merchants = toList(targetState.merchants);
    targetState.orders = toList(targetState.orders);
    targetState.ledger = toList(targetState.ledger);
    targetState.dealerRequests = toList(targetState.dealerRequests);
    targetState.dealerActivities = toList(targetState.dealerActivities);
    targetState.otpRequests = toList(targetState.otpRequests);
    if (targetState.offers !== undefined) targetState.offers = toList(targetState.offers);
    if (targetState.deletedProductIds !== undefined) targetState.deletedProductIds = toList(targetState.deletedProductIds);
    if (targetState.deletedMerchantIds !== undefined) targetState.deletedMerchantIds = toList(targetState.deletedMerchantIds);
    if (targetState.deletedOrderIds !== undefined) targetState.deletedOrderIds = toList(targetState.deletedOrderIds);
    if (targetState.deletedDealerRequestIds !== undefined) targetState.deletedDealerRequestIds = toList(targetState.deletedDealerRequestIds);
    if (!targetState.settings) targetState.settings = { ...DEFAULT_SETTINGS };
    if (!targetState.settings.masterAdminPwd) targetState.settings.masterAdminPwd = targetState.settings.adminPwd || "2628";
    if (!targetState.settings.adminPwd) targetState.settings.adminPwd = "2628";
    if (!targetState.settings.staffPwd) targetState.settings.staffPwd = "1122";
    if (!targetState.settings.firebaseConfigJSON || String(targetState.settings.firebaseConfigJSON).includes('...')) {
        targetState.settings.firebaseConfigJSON = JSON.stringify(DEFAULT_FIREBASE_CONFIG);
    }
    if (targetState.homeBanners && !Array.isArray(targetState.homeBanners)) {
        targetState.homeBanners = Object.values(targetState.homeBanners);
    }
    if (!targetState.homeBanners || targetState.homeBanners.length === 0) targetState.homeBanners = [...DEFAULT_HOME_BANNERS];
    if (!targetState.homeCategoryCards || targetState.homeCategoryCards.length === 0) targetState.homeCategoryCards = [...DEFAULT_HOME_CATEGORY_CARDS];

    if (Array.isArray(targetState.deletedMerchantIds)) {
        targetState.merchants = targetState.merchants.filter(m => m && !targetState.deletedMerchantIds.includes(m.id));
    }
    if (Array.isArray(targetState.deletedDealerRequestIds)) {
        targetState.dealerRequests = targetState.dealerRequests.filter(r => r && !targetState.deletedDealerRequestIds.includes(r.id));
    }
    if (Array.isArray(targetState.deletedProductIds)) {
        targetState.products = targetState.products.filter(p => p && !targetState.deletedProductIds.includes(p.id));
    }
    if (Array.isArray(targetState.deletedOrderIds)) {
        targetState.orders = targetState.orders.filter(o => o && !targetState.deletedOrderIds.includes(o.id));
        targetState.ledger = targetState.ledger.filter(l => l && (!l.orderId || !targetState.deletedOrderIds.includes(l.orderId)));
    }
}

function hydrateFromIDBOnBoot() {
    if (_hasLoadedFromIDB) return;
    _hasLoadedFromIDB = true;
    loadStateFromIDB().then((idbState) => {
        if (!idbState || typeof idbState !== 'object') return;
        // Never overwrite fresher live cloud data with cached IndexedDB snapshot
        if (_hasLoadedFromCloud) return;
        _isSyncingFromRemote = true;
        try {
            normalizeLoadedState(idbState);
            const role = getPortalRole();
            if (role === 'staff' && typeof sanitizeStaffData === 'function') {
                sanitizeStaffData(idbState);
            }
            state = idbState;
            window.state = state;
            _awaitingInitialSync = false;
            invalidatePerformanceCache();
            window.dispatchEvent(new CustomEvent('bms_remote_sync', { detail: state }));
            if (typeof refreshCurrentTab === 'function') {
                refreshCurrentTab();
            } else if (typeof renderDashboard === 'function') {
                renderDashboard();
            }
        } finally {
            _isSyncingFromRemote = false;
        }
    });
}

// Global Debounce Utility
function debounce(func, delay = 200) {
    let timer;
    return function(...args) {
        clearTimeout(timer);
        timer = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}
window.debounce = debounce;

// Performance Memoization Cache for Merchant Metrics
let _perfCache = new Map();
function invalidatePerformanceCache() {
    _perfCache.clear();
}
window.invalidatePerformanceCache = invalidatePerformanceCache;

function getEffectiveFirebaseConfig() {
    if (state && state.settings && state.settings.firebaseConfigJSON) {
        try {
            const parsed = typeof state.settings.firebaseConfigJSON === 'string'
                ? JSON.parse(state.settings.firebaseConfigJSON)
                : state.settings.firebaseConfigJSON;
            if (parsed && parsed.apiKey && parsed.databaseURL && !parsed.apiKey.includes('...')) {
                return parsed;
            }
        } catch (err) {}
    }
    return DEFAULT_FIREBASE_CONFIG;
}

function sanitizeStaffData(target) {
    if (!target) return;
    try {
        if (Array.isArray(target.products)) {
            target.products.forEach(p => {
                if (!p) return;
                p.price = 0;
                p.billRate = 0;
                p.boxPrice = 0;
                p.boxBillRate = 0;
                if (Array.isArray(p.variants)) {
                    p.variants.forEach(v => {
                        if (!v) return;
                        v.price = 0;
                        v.billRate = 0;
                    });
                }
                if (p.specifications && p.specifications.mrp) {
                    delete p.specifications.mrp;
                }
            });
        }
        if (Array.isArray(target.merchants)) {
            target.merchants.forEach(m => {
                if (!m) return;
                m.specialRates = {};
                m.balances = {};
                m.openingBalance = 0;
                m.currentBalance = 0;
            });
        }
        if (Array.isArray(target.orders)) {
            target.orders.forEach(o => {
                if (!o) return;
                o.totalBill = 0;
                o.totalCash = 0;
                o.totalAmount = 0;
                delete o.financials;
                if (Array.isArray(o.items)) {
                    o.items.forEach(it => {
                        it.price = 0;
                        it.billRate = 0;
                        it.total = 0;
                        it.cashAmount = 0;
                        it.billAmount = 0;
                    });
                }
            });
        }
        target.ledger = [];
    } catch(err) {
        console.error("sanitizeStaffData error:", err);
    }
}
window.sanitizeStaffData = sanitizeStaffData;

function reconcileDispatchedOrdersToLedger(targetState) {
    if (!targetState) return false;
    if (!Array.isArray(targetState.ledger)) targetState.ledger = [];
    if (!Array.isArray(targetState.orders)) return false;

    let modified = false;
    const deletedOrderIds = Array.isArray(targetState.deletedOrderIds) ? targetState.deletedOrderIds : [];
    const validOrders = targetState.orders.filter(o => o && o.id);
    const validOrderMap = new Map();
    validOrders.forEach(o => validOrderMap.set(o.id, o));

    // 1. Remove orphaned sales invoices whose orders are deleted or no longer Dispatched/Delivered
    const initialLen = targetState.ledger.length;
    targetState.ledger = targetState.ledger.filter(l => {
        if (!l) return false;
        if (!l.orderId) return true; // Keep manual payments / receipts / credits
        // If order was explicitly deleted
        if (deletedOrderIds.includes(l.orderId)) return false;
        // If order does not exist in state.orders
        const order = validOrderMap.get(l.orderId);
        if (!order) return false;
        // If order exists but is Cancelled or Pending (not Dispatched or Delivered)
        if (order.status !== "Dispatched" && order.status !== "Delivered") return false;
        return true;
    });
    if (targetState.ledger.length !== initialLen) {
        modified = true;
    }

    // 2. Add active dispatched orders if missing from ledger
    validOrders.forEach(order => {
        if (!order || (order.status !== "Dispatched" && order.status !== "Delivered")) return;

        // Check if white entry exists for this order
        const hasWhiteEntry = targetState.ledger.some(e => e && e.orderId === order.id && ((e.whiteAmount && e.whiteAmount > 0) || (e.id && e.id.endsWith('w'))));
        // Check if black entry exists for this order
        const hasBlackEntry = targetState.ledger.some(e => e && e.orderId === order.id && ((e.blackAmount && e.blackAmount > 0) || (e.id && e.id.endsWith('b'))));

        const m = (targetState.merchants || []).find(x => x.id === order.merchantId);
        const mName = m ? m.name : (order.merchantName || "Party");
        const dDate = order.dispatchDate || order.date || (new Date().toLocaleDateString('en-GB')).replace(/\//g, '.');
        const dTs = order.dispatchTimestamp || order.timestamp || Date.now();
        const refNo = order.performerNo || "INV-" + (order.id ? order.id.slice(-4) : "001");

        const billAmt = (typeof order.totalBill === 'number' && order.totalBill > 0) ? order.totalBill : 0;
        const cashAmt = (typeof order.totalCash === 'number' && order.totalCash > 0) ? order.totalCash : 0;

        if (!hasWhiteEntry && billAmt > 0) {
            targetState.ledger.push({
                id: "led-" + dTs + "w",
                orderId: order.id,
                merchantId: order.merchantId,
                merchantName: mName,
                date: dDate,
                refNo: refNo,
                description: "Sales Invoice (Official Book)",
                whiteAmount: billAmt,
                blackAmount: 0,
                status: "Cleared"
            });
            modified = true;
        }

        if (!hasBlackEntry && cashAmt > 0) {
            targetState.ledger.push({
                id: "led-" + dTs + "b",
                orderId: order.id,
                merchantId: order.merchantId,
                merchantName: mName,
                date: dDate,
                refNo: refNo,
                description: "Cash Sale (Black Book)",
                whiteAmount: 0,
                blackAmount: cashAmt,
                status: "Cleared"
            });
            modified = true;
        }
    });

    return modified;
}
window.reconcileDispatchedOrdersToLedger = reconcileDispatchedOrdersToLedger;

let _localAdminWriteOccurred = false;

function initFirebaseSync() {
    if (_firebaseListenerAttached) return;
    try {
        if (typeof firebase === 'undefined') {
            console.warn("Firebase SDK not loaded.");
            return;
        }
        
        const config = getEffectiveFirebaseConfig();
        if (!config || !config.apiKey || !config.databaseURL) {
            console.warn("Firebase config incomplete.");
            return;
        }
        
        if (!firebase.apps.length) {
            firebase.initializeApp(config);
        }
        window.firebaseDB = firebase.database();
        _firebaseInitialized = true;
        _firebaseListenerAttached = true;
        console.log("Firebase Realtime Cloud Database connected successfully! (rabbitbathware-d9d1b)");

        if (!_networkListenersAttached && typeof window !== 'undefined') {
            _networkListenersAttached = true;
            window.addEventListener('online', () => {
                updateOfflineSyncIndicator();
                setTimeout(() => {
                    if (typeof flushOfflineSyncQueue === 'function') flushOfflineSyncQueue();
                }, 700);
            });
            window.addEventListener('offline', () => {
                _firebaseConnected = false;
                updateOfflineSyncIndicator();
            });
        }

        // Monitor live Firebase RTDB connection state & auto-flush any offline queue when reconnected
        window.firebaseDB.ref(".info/connected").on("value", (connSnap) => {
            _firebaseConnected = (connSnap && connSnap.val() === true);
            updateOfflineSyncIndicator();
            if (_firebaseConnected && !isDealerPortal()) {
                setTimeout(() => {
                    if (typeof flushOfflineSyncQueue === 'function') flushOfflineSyncQueue();
                }, 400);
            }
        });

        // Boot Initial Cloud Sync once, then attach lightweight incremental listeners
        // (Prevents re-downloading & re-cloning 14MB+ bms_state/products on every tiny order/activity change)
        let _incrementalListenersAttached = false;
        let _remoteRefreshTimer = null;
        let _lastRemoteSection = null;
        const _sectionBootJsonCache = {};

        function scheduleRemoteUiRefresh(sectionName = null) {
            if (sectionName) _lastRemoteSection = sectionName;
            if (_remoteRefreshTimer) clearTimeout(_remoteRefreshTimer);
            _remoteRefreshTimer = setTimeout(() => {
                _remoteRefreshTimer = null;
                const sec = _lastRemoteSection;
                _lastRemoteSection = null;
                window.dispatchEvent(new CustomEvent('bms_remote_sync', { detail: { state, section: sec } }));
                if (typeof refreshCurrentTab === 'function') {
                    refreshCurrentTab();
                } else if (typeof renderDashboard === 'function') {
                    renderDashboard();
                }
            }, 90);
        }

        function attachIncrementalCloudListeners() {
            if (_incrementalListenersAttached || !window.firebaseDB) return;
            _incrementalListenersAttached = true;

            const role = getPortalRole();
            const isReadOnlyCatalogRole = (role === 'dealer' || role === 'staff');

            // 1. Incremental Product Child Listeners (~60KB per edit instead of 14MB array reload)
            const productsRef = window.firebaseDB.ref("bms_state/products");
            const handleRemoteProductUpsert = (snap) => {
                const fbKey = snap.key;
                const pVal = snap.val();
                if (!pVal || typeof pVal !== 'object' || !pVal.id) return;

                const delProds = Array.isArray(state.deletedProductIds) ? state.deletedProductIds : [];
                if (delProds.includes(pVal.id) || _queuedDeletedProductIds.has(pVal.id)) return;

                const pendingEntry = _pendingAtomicProducts.get(pVal.id);
                if (pendingEntry) {
                    if ((pVal.updatedAt || 0) >= (pendingEntry.ts || 0)) {
                        _pendingAtomicProducts.delete(pVal.id);
                    } else {
                        return;
                    }
                }

                if (!Array.isArray(state.products)) state.products = [];
                const idx = state.products.findIndex(x => x && x.id === pVal.id);
                if (idx >= 0) {
                    const cur = state.products[idx];
                    // Fast O(1) skip for initial child_added replay & identical echoes
                    if (_productFirebaseKeys.get(pVal.id) === fbKey &&
                        (cur.updatedAt || 0) === (pVal.updatedAt || 0) &&
                        cur.stock === pVal.stock &&
                        cur.price === pVal.price &&
                        cur.billRate === pVal.billRate &&
                        cur.isHidden === pVal.isHidden &&
                        cur.grade === pVal.grade &&
                        cur.model === pVal.model) {
                        return;
                    }
                }

                _productFirebaseKeys.set(pVal.id, fbKey);
                if (role === 'staff' && typeof sanitizeStaffData === 'function') {
                    const tmp = { products: [pVal] };
                    sanitizeStaffData(tmp);
                }

                _isSyncingFromRemote = true;
                try {
                    if (idx >= 0) state.products[idx] = pVal;
                    else state.products.push(pVal);
                    saveStateToIDB(state);
                    invalidatePerformanceCache();
                } finally {
                    _isSyncingFromRemote = false;
                }
                scheduleRemoteUiRefresh('products');
            };

            productsRef.on("child_added", handleRemoteProductUpsert);
            productsRef.on("child_changed", handleRemoteProductUpsert);
            productsRef.on("child_removed", (snap) => {
                const fbKey = snap.key;
                const pVal = snap.val();
                const pid = (pVal && pVal.id) ? pVal.id : (() => {
                    for (const [kPid, kFb] of _productFirebaseKeys.entries()) {
                        if (kFb === fbKey) return kPid;
                    }
                    return null;
                })();
                if (!pid || _pendingAtomicProducts.has(pid)) return;
                _productFirebaseKeys.delete(pid);
                if (!Array.isArray(state.products)) return;
                const prevLen = state.products.length;
                state.products = state.products.filter(x => x && x.id !== pid);
                if (state.products.length !== prevLen) {
                    saveStateToIDB(state);
                    invalidatePerformanceCache();
                    scheduleRemoteUiRefresh('products');
                }
            });

            // 2. Lightweight Section Listeners (Total < 50KB across all sections)
            const lightSections = [
                'merchants', 'orders', 'dealerRequests', 'dealerActivities', 'ledger',
                'offers', 'qualityGrades', 'categories', 'categoryTree', 'subSubCategoryTree',
                'categoryMeta', 'specTemplates', 'settings', 'homeBanners', 'homeCategoryCards', 'otpRequests',
                'deletedProductIds', 'deletedOrderIds', 'deletedMerchantIds', 'deletedDealerRequestIds'
            ];

            lightSections.forEach(sec => {
                window.firebaseDB.ref(`bms_state/${sec}`).on("value", (snap) => {
                    const val = snap.val();
                    let nextJson = '';
                    try { nextJson = JSON.stringify(val); } catch (e) { return; }
                    if (_sectionBootJsonCache[sec] === nextJson) return;
                    _sectionBootJsonCache[sec] = nextJson;

                    _isSyncingFromRemote = true;
                    try {
                        let processed = val;
                        if (sec === 'homeBanners' && processed && !Array.isArray(processed)) {
                            processed = Object.values(processed);
                        }
                        if (sec === 'deletedProductIds' && processed && !Array.isArray(processed) && typeof processed === 'object') {
                            processed = Object.values(processed).filter(Boolean);
                        }
                        if (sec === 'merchants' && Array.isArray(processed)) {
                            const delM = Array.isArray(state.deletedMerchantIds) ? state.deletedMerchantIds : [];
                            processed = processed.filter(m => m && !delM.includes(m.id));
                        } else if (sec === 'dealerRequests' && Array.isArray(processed)) {
                            const delR = Array.isArray(state.deletedDealerRequestIds) ? state.deletedDealerRequestIds : [];
                            processed = processed.filter(r => r && !delR.includes(r.id));
                        } else if (sec === 'orders') {
                            const delO = Array.isArray(state.deletedOrderIds) ? state.deletedOrderIds : [];
                            let list = Array.isArray(processed) ? processed.filter(o => o && !delO.includes(o.id)) : [];
                            if (_pendingAtomicOrders.size > 0) {
                                const rIds = new Set(list.map(o => o && o.id).filter(Boolean));
                                _pendingAtomicOrders.forEach((pendingOrd, ordId) => {
                                    if (rIds.has(ordId) || delO.includes(ordId)) _pendingAtomicOrders.delete(ordId);
                                    else if (pendingOrd) list.push(pendingOrd);
                                });
                            }
                            processed = list;
                        } else if (sec === 'ledger' && Array.isArray(processed)) {
                            const delO = Array.isArray(state.deletedOrderIds) ? state.deletedOrderIds : [];
                            processed = processed.filter(l => l && (!l.orderId || !delO.includes(l.orderId)));
                        }

                        if (processed !== null && processed !== undefined) {
                            state[sec] = processed;
                        } else if (['merchants','orders','dealerRequests','dealerActivities','ledger','offers','otpRequests','deletedProductIds','deletedOrderIds','deletedMerchantIds','deletedDealerRequestIds'].includes(sec)) {
                            state[sec] = [];
                        }

                        if (sec === 'deletedProductIds' && Array.isArray(state.deletedProductIds) && Array.isArray(state.products)) {
                            state.products = state.products.filter(p => p && !state.deletedProductIds.includes(p.id));
                        } else if (sec === 'deletedOrderIds' && Array.isArray(state.deletedOrderIds)) {
                            if (Array.isArray(state.orders)) state.orders = state.orders.filter(o => o && !state.deletedOrderIds.includes(o.id));
                            if (Array.isArray(state.ledger)) state.ledger = state.ledger.filter(l => l && (!l.orderId || !state.deletedOrderIds.includes(l.orderId)));
                        } else if (sec === 'deletedMerchantIds' && Array.isArray(state.deletedMerchantIds) && Array.isArray(state.merchants)) {
                            state.merchants = state.merchants.filter(m => m && !state.deletedMerchantIds.includes(m.id));
                        }

                        if (sec === 'orders' && !isReadOnlyCatalogRole && typeof reconcileDispatchedOrdersToLedger === 'function') {
                            reconcileDispatchedOrdersToLedger(state);
                        }
                        normalizeLoadedState(state);
                        if (role === 'staff' && typeof sanitizeStaffData === 'function') {
                            sanitizeStaffData(state);
                        }
                        saveStateToIDB(state);
                        invalidatePerformanceCache();
                    } finally {
                        _isSyncingFromRemote = false;
                    }
                    scheduleRemoteUiRefresh(sec);
                });
            });
        }

        // Initial single Cloud Fetch, then switch to incremental listeners
        window.firebaseDB.ref("bms_state").once("value", (snapshot) => {
            const remoteVal = snapshot.val();
            const role = getPortalRole();
            const isReadOnlyCatalogRole = (role === 'dealer' || role === 'staff');

            _hasLoadedFromCloud = true;
            _awaitingInitialSync = false;

            if (remoteVal && typeof remoteVal === 'object' && Object.keys(remoteVal).length > 0) {
                _isSyncingFromRemote = true;
                
                if (remoteVal.homeBanners && !Array.isArray(remoteVal.homeBanners)) {
                    remoteVal.homeBanners = Object.values(remoteVal.homeBanners);
                }
                if (state && state.homeBanners && !Array.isArray(state.homeBanners)) {
                    state.homeBanners = Object.values(state.homeBanners);
                }

                if (remoteVal.deletedProductIds && !Array.isArray(remoteVal.deletedProductIds) && typeof remoteVal.deletedProductIds === 'object') {
                    remoteVal.deletedProductIds = Object.values(remoteVal.deletedProductIds).filter(Boolean);
                }

                // Track & merge tombstones so permanently deleted items are NEVER resurrected
                const remoteDeletedMerchants = Array.isArray(remoteVal.deletedMerchantIds) ? remoteVal.deletedMerchantIds : [];
                const localDeletedMerchants = (!isReadOnlyCatalogRole && _localAdminWriteOccurred && state && Array.isArray(state.deletedMerchantIds)) ? state.deletedMerchantIds : [];
                const allDeletedMerchants = Array.from(new Set([...remoteDeletedMerchants, ...localDeletedMerchants]));
                remoteVal.deletedMerchantIds = allDeletedMerchants;

                const remoteDeletedReqs = Array.isArray(remoteVal.deletedDealerRequestIds) ? remoteVal.deletedDealerRequestIds : [];
                const localDeletedReqs = (!isReadOnlyCatalogRole && _localAdminWriteOccurred && state && Array.isArray(state.deletedDealerRequestIds)) ? state.deletedDealerRequestIds : [];
                const allDeletedReqs = Array.from(new Set([...remoteDeletedReqs, ...localDeletedReqs]));
                remoteVal.deletedDealerRequestIds = allDeletedReqs;

                const remoteDeletedProducts = Array.isArray(remoteVal.deletedProductIds) ? remoteVal.deletedProductIds : [];
                const localDeletedProducts = (!isReadOnlyCatalogRole && _localAdminWriteOccurred && state && Array.isArray(state.deletedProductIds)) ? state.deletedProductIds : [];
                const queuedDeletedProducts = (!isReadOnlyCatalogRole && _queuedDeletedProductIds.size > 0) ? Array.from(_queuedDeletedProductIds) : [];
                const allDeletedProducts = Array.from(new Set([...remoteDeletedProducts, ...localDeletedProducts, ...queuedDeletedProducts]))
                    .filter(did => !_pendingAtomicProducts.has(did));
                remoteVal.deletedProductIds = allDeletedProducts;

                const remoteDeletedOrders = Array.isArray(remoteVal.deletedOrderIds) ? remoteVal.deletedOrderIds : [];
                const localDeletedOrders = (!isReadOnlyCatalogRole && _localAdminWriteOccurred && state && Array.isArray(state.deletedOrderIds)) ? state.deletedOrderIds : [];
                const allDeletedOrders = Array.from(new Set([...remoteDeletedOrders, ...localDeletedOrders]));
                remoteVal.deletedOrderIds = allDeletedOrders;

                // Capture Firebase child keys for products (supports both array indices & prod-<id> keys)
                if (remoteVal.products && typeof remoteVal.products === 'object') {
                    Object.entries(remoteVal.products).forEach(([fbKey, pVal]) => {
                        if (pVal && pVal.id) {
                            _productFirebaseKeys.set(pVal.id, fbKey);
                        }
                    });
                    if (!Array.isArray(remoteVal.products)) {
                        remoteVal.products = Object.values(remoteVal.products).filter(Boolean);
                    }
                }

                // Seed lightweight section signature cache before incremental listeners attach
                [
                    'merchants', 'orders', 'dealerRequests', 'dealerActivities', 'ledger',
                    'offers', 'qualityGrades', 'categories', 'categoryTree', 'subSubCategoryTree',
                    'categoryMeta', 'specTemplates', 'settings', 'homeBanners', 'homeCategoryCards', 'otpRequests',
                    'deletedProductIds', 'deletedOrderIds', 'deletedMerchantIds', 'deletedDealerRequestIds'
                ].forEach(sec => {
                    try { _sectionBootJsonCache[sec] = JSON.stringify(remoteVal[sec] === undefined ? null : remoteVal[sec]); } catch (e) {}
                });

                // Strip any deleted items from remoteVal
                if (Array.isArray(remoteVal.merchants)) {
                    remoteVal.merchants = remoteVal.merchants.filter(m => m && !allDeletedMerchants.includes(m.id));
                }
                if (Array.isArray(remoteVal.dealerRequests)) {
                    remoteVal.dealerRequests = remoteVal.dealerRequests.filter(r => r && !allDeletedReqs.includes(r.id));
                }
                if (Array.isArray(remoteVal.products)) {
                    remoteVal.products = remoteVal.products.filter(p => p && !allDeletedProducts.includes(p.id));
                }
                if (Array.isArray(remoteVal.orders)) {
                    remoteVal.orders = remoteVal.orders.filter(o => o && !allDeletedOrders.includes(o.id));
                }
                if (Array.isArray(remoteVal.ledger)) {
                    remoteVal.ledger = remoteVal.ledger.filter(l => l && (!l.orderId || !allDeletedOrders.includes(l.orderId)));
                }

                // Only Admin / Master Admin with active offline edits in this session can merge additions back to cloud.
                // Dealer & Staff Portals NEVER merge stale local products/merchants back onto Firebase.
                let hasLocalAdditions = false;
                let addedOrNewerLocalProducts = [];
                if (!isReadOnlyCatalogRole && _localAdminWriteOccurred && state) {
                    if (Array.isArray(state.merchants) && state.merchants.length > 0) {
                        const remoteMerchants = Array.isArray(remoteVal.merchants) ? remoteVal.merchants : [];
                        const mergedMerchants = [...remoteMerchants];
                        state.merchants.forEach(lm => {
                            if (!lm || allDeletedMerchants.includes(lm.id)) return;
                            if (!mergedMerchants.some(rm => (rm.id && rm.id === lm.id) || (rm.uid && rm.uid === lm.uid))) {
                                mergedMerchants.push(lm);
                                hasLocalAdditions = true;
                            }
                        });
                        remoteVal.merchants = mergedMerchants;
                    }

                    if (Array.isArray(state.products) && state.products.length > 0) {
                        const remoteProducts = Array.isArray(remoteVal.products) ? remoteVal.products : [];
                        const mergedProducts = [...remoteProducts];
                        state.products.forEach(lp => {
                            if (!lp || !lp.id || allDeletedProducts.includes(lp.id)) return;
                            const rIdx = mergedProducts.findIndex(rp => rp && rp.id === lp.id);
                            if (rIdx === -1) {
                                mergedProducts.push(lp);
                                addedOrNewerLocalProducts.push(lp);
                            } else if ((lp.updatedAt || 0) > (mergedProducts[rIdx].updatedAt || 0)) {
                                mergedProducts[rIdx] = lp;
                                addedOrNewerLocalProducts.push(lp);
                            }
                        });
                        remoteVal.products = mergedProducts;
                    }

                    if (Array.isArray(state.orders) && state.orders.length > 0) {
                        const remoteOrders = Array.isArray(remoteVal.orders) ? remoteVal.orders : [];
                        const mergedOrders = [...remoteOrders];
                        state.orders.forEach(lo => {
                            if (!lo || allDeletedOrders.includes(lo.id)) return;
                            if (!mergedOrders.some(ro => ro.id && ro.id === lo.id)) {
                                mergedOrders.push(lo);
                                hasLocalAdditions = true;
                            }
                        });
                        remoteVal.orders = mergedOrders;
                    }

                    if (Array.isArray(state.dealerRequests) && state.dealerRequests.length > 0) {
                        const remoteReqs = Array.isArray(remoteVal.dealerRequests) ? remoteVal.dealerRequests : [];
                        const mergedReqs = [...remoteReqs];
                        state.dealerRequests.forEach(lr => {
                            if (!lr || allDeletedReqs.includes(lr.id)) return;
                            if (!mergedReqs.some(rr => rr.id && rr.id === lr.id)) {
                                mergedReqs.push(lr);
                                hasLocalAdditions = true;
                            }
                        });
                        remoteVal.dealerRequests = mergedReqs;
                    }

                    const remoteLedger = Array.isArray(remoteVal.ledger) ? remoteVal.ledger : [];
                    const mergedLedger = [...remoteLedger];
                    if (Array.isArray(state.ledger) && state.ledger.length > 0) {
                        state.ledger.forEach(ll => {
                            if (!ll || !ll.id) return;
                            if (ll.orderId && allDeletedOrders.includes(ll.orderId)) return;
                            if (!mergedLedger.some(rl => rl.id === ll.id)) {
                                mergedLedger.push(ll);
                                hasLocalAdditions = true;
                            }
                        });
                    }
                    remoteVal.ledger = mergedLedger;
                }

                normalizeLoadedState(remoteVal);
                if (_pendingAtomicProducts.size > 0) {
                    const remoteProdMap = new Map((remoteVal.products || []).filter(p => p && p.id).map(p => [p.id, p]));
                    _pendingAtomicProducts.forEach((entry, pid) => {
                        if (allDeletedProducts && allDeletedProducts.includes(pid)) {
                            _pendingAtomicProducts.delete(pid);
                            return;
                        }
                        const rp = remoteProdMap.get(pid);
                        if (rp && (rp.updatedAt || 0) >= (entry.ts || 0)) {
                            _pendingAtomicProducts.delete(pid);
                        } else if (entry && entry.prod) {
                            const idx = remoteVal.products.findIndex(x => x && x.id === pid);
                            if (idx >= 0) remoteVal.products[idx] = entry.prod;
                            else remoteVal.products.push(entry.prod);
                        }
                    });
                }
                if (_pendingAtomicOrders.size > 0) {
                    const remoteOrderIds = new Set((remoteVal.orders || []).map(o => o && o.id).filter(Boolean));
                    _pendingAtomicOrders.forEach((pendingOrd, ordId) => {
                        if (remoteOrderIds.has(ordId) || (allDeletedOrders && allDeletedOrders.includes(ordId))) {
                            _pendingAtomicOrders.delete(ordId);
                        } else if (pendingOrd) {
                            remoteVal.orders.push(pendingOrd);
                        }
                    });
                }
                state = remoteVal;
                window.state = state;

                // Only Admin / Master Admin reconcile missing ledger entries
                if (!isReadOnlyCatalogRole && typeof reconcileDispatchedOrdersToLedger === 'function') {
                    if (reconcileDispatchedOrdersToLedger(state)) {
                        hasLocalAdditions = true;
                    }
                }
                if (role === 'staff' && typeof sanitizeStaffData === 'function') {
                    sanitizeStaffData(state);
                }

                // Persist full state in IndexedDB cleanly (and remove legacy <5MB localStorage bms_state)
                saveStateToIDB(state, true);
                invalidatePerformanceCache();
                _isSyncingFromRemote = false;
                if (!isReadOnlyCatalogRole && typeof triggerAutoPcBackup === 'function') {
                    setTimeout(() => triggerAutoPcBackup('cloud_sync'), 1800);
                }

                // Push any locally-added/newer products atomically by ID without overwriting full array
                if (!isReadOnlyCatalogRole && typeof addedOrNewerLocalProducts !== 'undefined' && addedOrNewerLocalProducts.length > 0 && typeof cloudSaveProduct === 'function') {
                    addedOrNewerLocalProducts.forEach(lp => cloudSaveProduct(lp));
                }

                // Only Admin / Master Admin push reconciled additions back up (excluding products monolith)
                if (hasLocalAdditions && !isReadOnlyCatalogRole) {
                    console.log("Admin offline/reconciled updates merged with cloud state, syncing back...");
                    debouncedCloudPush();
                }

                // Preserve any offline-queued section edits before rendering
                if (!isReadOnlyCatalogRole && _offlineSyncQueue.length > 0) {
                    _offlineSyncQueue.forEach(q => {
                        if (q && q.type === 'save_sections' && q.payload && q.payload.sectionData) {
                            Object.entries(q.payload.sectionData).forEach(([sec, val]) => {
                                if (sec && sec !== 'products' && val !== undefined) {
                                    state[sec] = JSON.parse(JSON.stringify(val));
                                }
                            });
                        }
                    });
                    saveStateToIDB(state, true);
                    if (_firebaseConnected && typeof flushOfflineSyncQueue === 'function') {
                        setTimeout(() => flushOfflineSyncQueue(), 250);
                    }
                }

                // Dispatch event across tabs and portals, then attach fast incremental listeners
                window.dispatchEvent(new CustomEvent('bms_remote_sync', { detail: { state, section: 'all' } }));
                if (typeof refreshCurrentTab === 'function') {
                    refreshCurrentTab();
                } else if (typeof renderDashboard === 'function') {
                    renderDashboard();
                }
                attachIncrementalCloudListeners();
            } else {
                // Only Admin / Master Admin can seed a truly empty Firebase database (NEVER Dealer/Staff)
                if (!isReadOnlyCatalogRole && state && Array.isArray(state.products) && state.products.length > 0) {
                    console.log("Cloud RTDB is empty. Seeding initial state to Firebase...");
                    syncToCloud(true);
                }
                attachIncrementalCloudListeners();
            }
        });
    } catch (e) {
        console.error("Firebase sync initialization error:", e);
    }
}
window.initFirebaseSync = initFirebaseSync;

// Atomic Cloud Transaction Helpers for Multi-User Dealer Portal Safety
async function cloudSubmitOrder(newOrder) {
    if (!newOrder || !newOrder.id) return false;
    const cleanOrder = JSON.parse(JSON.stringify(newOrder));
    if (!state.orders) state.orders = [];
    const idx = state.orders.findIndex(o => o && o.id === cleanOrder.id);
    if (idx >= 0) state.orders[idx] = cleanOrder;
    else state.orders.push(cleanOrder);
    _pendingAtomicOrders.set(cleanOrder.id, cleanOrder);
    saveStateToIDB(state);

    if (!_firebaseInitialized || !window.firebaseDB) {
        if (typeof initFirebaseSync === 'function') initFirebaseSync();
    }
    if (!_firebaseInitialized || !window.firebaseDB) return false;

    const ordersRef = window.firebaseDB.ref("bms_state/orders");
    try {
        const txResult = await ordersRef.transaction((currentOrders) => {
            const list = Array.isArray(currentOrders)
                ? currentOrders.filter(Boolean)
                : (currentOrders && typeof currentOrders === 'object' ? Object.values(currentOrders).filter(Boolean) : []);
            const existingIdx = list.findIndex(o => o && o.id === cleanOrder.id);
            if (existingIdx >= 0) {
                list[existingIdx] = cleanOrder;
            } else {
                list.push(cleanOrder);
            }
            return list;
        });
        if (txResult && txResult.committed) {
            return true;
        }
    } catch (err) {
        console.warn("Atomic order transaction failed, attempting read-merge-set fallback:", err);
    }

    // Fallback: direct read -> merge -> set if transaction aborted/conflicted
    try {
        const snap = await ordersRef.once('value');
        const currentOrders = snap ? snap.val() : null;
        const list = Array.isArray(currentOrders)
            ? currentOrders.filter(Boolean)
            : (currentOrders && typeof currentOrders === 'object' ? Object.values(currentOrders).filter(Boolean) : []);
        const existingIdx = list.findIndex(o => o && o.id === cleanOrder.id);
        if (existingIdx >= 0) {
            list[existingIdx] = cleanOrder;
        } else {
            list.push(cleanOrder);
        }
        await ordersRef.set(list);
        return true;
    } catch (fallbackErr) {
        console.warn("Atomic order fallback submit error:", fallbackErr);
        return false;
    }
}
window.cloudSubmitOrder = cloudSubmitOrder;

function cloudRemoveOrderById(orderId) {
    if (!orderId) return Promise.resolve(false);
    if (Array.isArray(state.orders)) {
        state.orders = state.orders.filter(o => o && o.id !== orderId);
    }
    saveStateToIDB(state);
    if (!_firebaseInitialized || !window.firebaseDB) return Promise.resolve(false);
    return window.firebaseDB.ref("bms_state/orders").transaction((currentOrders) => {
        const list = Array.isArray(currentOrders) ? currentOrders.filter(Boolean) : (currentOrders ? Object.values(currentOrders).filter(Boolean) : []);
        return list.filter(o => o && o.id !== orderId);
    }).catch(err => {
        console.warn("Atomic order remove error:", err);
        return false;
    });
}
window.cloudRemoveOrderById = cloudRemoveOrderById;

function cloudSubmitDealerRequest(newReq) {
    if (!newReq || !newReq.id) return Promise.resolve(false);
    if (!state.dealerRequests) state.dealerRequests = [];
    state.dealerRequests.push(newReq);
    saveStateToIDB(state);
    if (!_firebaseInitialized || !window.firebaseDB) return Promise.resolve(false);
    const cleanReq = JSON.parse(JSON.stringify(newReq));
    return window.firebaseDB.ref("bms_state/dealerRequests").transaction((currentReqs) => {
        const list = Array.isArray(currentReqs) ? currentReqs.filter(Boolean) : (currentReqs ? Object.values(currentReqs).filter(Boolean) : []);
        if (!list.some(r => r && r.id === cleanReq.id)) {
            list.push(cleanReq);
        }
        return list;
    }).catch(err => {
        console.warn("Atomic dealer request error:", err);
        return false;
    });
}
window.cloudSubmitDealerRequest = cloudSubmitDealerRequest;

function cloudUpdateMerchantFields(merchantId, patchObj) {
    if (!merchantId || !patchObj || typeof patchObj !== 'object') return Promise.resolve(false);
    saveStateToIDB(state);
    if (!_firebaseInitialized || !window.firebaseDB) return Promise.resolve(false);
    const cleanPatch = JSON.parse(JSON.stringify(patchObj));
    return window.firebaseDB.ref("bms_state/merchants").transaction((currentMerchants) => {
        const list = Array.isArray(currentMerchants) ? currentMerchants.filter(Boolean) : (currentMerchants ? Object.values(currentMerchants).filter(Boolean) : []);
        const idx = list.findIndex(m => m && (m.id === merchantId || m.uid === merchantId));
        if (idx >= 0) {
            Object.assign(list[idx], cleanPatch);
        }
        return list;
    }).catch(err => {
        console.warn("Atomic merchant update error:", err);
        return false;
    });
}
window.cloudUpdateMerchantFields = cloudUpdateMerchantFields;

function showCloudSyncToast(msg, type = 'info') {
    if (typeof document === 'undefined') return;
    let el = document.getElementById('bms-cloud-toast');
    if (!el) {
        el = document.createElement('div');
        el.id = 'bms-cloud-toast';
        el.style = 'position:fixed; bottom:18px; right:18px; z-index:99999; padding:0.6rem 1rem; border-radius:8px; font-family:Outfit,sans-serif; font-size:0.82rem; font-weight:700; box-shadow:0 8px 24px rgba(0,0,0,0.22); transition:opacity 0.25s; display:flex; align-items:center; gap:7px;';
        document.body.appendChild(el);
    }
    if (type === 'success') {
        el.style.background = '#15803d'; el.style.color = '#fff';
    } else if (type === 'error') {
        el.style.background = '#dc2626'; el.style.color = '#fff';
    } else {
        el.style.background = '#0e254f'; el.style.color = '#fff';
    }
    el.innerHTML = msg;
    el.style.opacity = '1';
    el.style.display = 'flex';
    clearTimeout(window._cloudToastTimer);
    if (type !== 'loading') {
        window._cloudToastTimer = setTimeout(() => {
            el.style.opacity = '0';
            setTimeout(() => { if (el) el.style.display = 'none'; }, 260);
        }, 3000);
    }
}
window.showCloudSyncToast = showCloudSyncToast;

// Atomic Per-Product Cloud Helpers (With Offline Auto-Sync Queue + Timeout Protection)
async function cloudSaveProduct(prod) {
    if (!prod || !prod.id || isDealerPortal()) return false;
    const role = getPortalRole();
    if (role === 'admin' || role === 'master_admin') {
        _localAdminWriteOccurred = true;
    }

    prod.updatedAt = Date.now();
    const cleanProd = JSON.parse(JSON.stringify(prod));

    if (!state.products) state.products = [];
    const idx = state.products.findIndex(p => p && p.id === cleanProd.id);
    if (idx >= 0) state.products[idx] = cleanProd;
    else state.products.push(cleanProd);

    if (Array.isArray(state.deletedProductIds)) {
        state.deletedProductIds = state.deletedProductIds.filter(did => did !== cleanProd.id);
    }
    _queuedDeletedProductIds.delete(cleanProd.id);
    _pendingAtomicProducts.set(cleanProd.id, { prod: cleanProd, ts: cleanProd.updatedAt });
    window.state = state;
    saveStateToIDB(state);
    invalidatePerformanceCache();
    if ((role === 'admin' || role === 'master_admin') && typeof triggerAutoPcBackup === 'function') {
        triggerAutoPcBackup('product_save');
    }

    if (!_firebaseInitialized || !window.firebaseDB) {
        if (typeof initFirebaseSync === 'function') initFirebaseSync();
    }

    const isOfflineNow = (typeof navigator !== 'undefined' && navigator.onLine === false) || !_firebaseInitialized || !window.firebaseDB || !_firebaseConnected;
    if (isOfflineNow) {
        enqueueOfflineOp({ type: 'save_product', prodId: cleanProd.id, payload: cleanProd, ts: cleanProd.updatedAt });
        showCloudSyncToast('<i class="fa-solid fa-floppy-disk"></i> Offline Saved — Net આવતા જ Auto-Sync થશે!', 'info');
        return 'queued';
    }

    const fbKey = _productFirebaseKeys.get(cleanProd.id) || cleanProd.id;
    _productFirebaseKeys.set(cleanProd.id, fbKey);

    showCloudSyncToast('<i class="fa-solid fa-cloud-arrow-up fa-spin"></i> Saving product to Live Cloud...', 'loading');
    try {
        await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${fbKey}`).set(cleanProd), 4500);
        if (Array.isArray(state.deletedProductIds)) {
            window.firebaseDB.ref("bms_state/deletedProductIds").set(JSON.parse(JSON.stringify(state.deletedProductIds))).catch(() => {});
        }
        removeOfflineProductOp(cleanProd.id);
        showCloudSyncToast('<i class="fa-solid fa-circle-check"></i> Saved &amp; Synced Live!', 'success');
        return 'live';
    } catch (err) {
        console.warn("Atomic product save queued offline:", err);
        enqueueOfflineOp({ type: 'save_product', prodId: cleanProd.id, payload: cleanProd, ts: cleanProd.updatedAt });
        showCloudSyncToast('<i class="fa-solid fa-floppy-disk"></i> Net ધીમું/બંધ છે — Local સેવ થયું (Auto-Sync થશે)', 'info');
        return 'queued';
    }
}
window.cloudSaveProduct = cloudSaveProduct;

async function cloudPatchProduct(prodId, patchObj) {
    if (!prodId || !patchObj || typeof patchObj !== 'object' || isDealerPortal()) return false;
    const role = getPortalRole();
    if (role === 'admin' || role === 'master_admin') {
        _localAdminWriteOccurred = true;
    }

    const cleanPatch = JSON.parse(JSON.stringify({ ...patchObj, updatedAt: Date.now() }));
    const p = (state.products || []).find(x => x && x.id === prodId);
    if (p) {
        Object.assign(p, cleanPatch);
        _pendingAtomicProducts.set(prodId, { prod: JSON.parse(JSON.stringify(p)), ts: cleanPatch.updatedAt });
    }
    window.state = state;
    saveStateToIDB(state);
    invalidatePerformanceCache();
    if ((role === 'admin' || role === 'master_admin') && typeof triggerAutoPcBackup === 'function') {
        triggerAutoPcBackup('product_patch');
    }

    if (!_firebaseInitialized || !window.firebaseDB) {
        if (typeof initFirebaseSync === 'function') initFirebaseSync();
    }

    const isOfflineNow = (typeof navigator !== 'undefined' && navigator.onLine === false) || !_firebaseInitialized || !window.firebaseDB || !_firebaseConnected;
    if (isOfflineNow) {
        enqueueOfflineOp({ type: 'patch_product', prodId, payload: cleanPatch, ts: cleanPatch.updatedAt });
        showCloudSyncToast('<i class="fa-solid fa-floppy-disk"></i> Offline Updated — Net આવતા જ Auto-Sync થશે!', 'info');
        return 'queued';
    }

    const fbKey = _productFirebaseKeys.get(prodId);
    if (!fbKey) {
        return p ? cloudSaveProduct(p) : false;
    }
    try {
        await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${fbKey}`).update(cleanPatch), 3500);
        removeOfflineProductOp(prodId);
        showCloudSyncToast('<i class="fa-solid fa-circle-check"></i> Updated Live!', 'success');
        return 'live';
    } catch (err) {
        console.warn("Atomic product patch queued offline:", err);
        enqueueOfflineOp({ type: 'patch_product', prodId, payload: cleanPatch, ts: cleanPatch.updatedAt });
        showCloudSyncToast('<i class="fa-solid fa-floppy-disk"></i> Offline Updated — Net આવતા જ Auto-Sync થશે!', 'info');
        return 'queued';
    }
}
window.cloudPatchProduct = cloudPatchProduct;

async function cloudDeleteProduct(prodId) {
    if (!prodId || isDealerPortal()) return false;
    const role = getPortalRole();
    if (role === 'admin' || role === 'master_admin') {
        _localAdminWriteOccurred = true;
    }

    _pendingAtomicProducts.delete(prodId);
    _queuedDeletedProductIds.add(prodId);
    if (!state.deletedProductIds) state.deletedProductIds = [];
    if (!state.deletedProductIds.includes(prodId)) state.deletedProductIds.push(prodId);
    state.products = (state.products || []).filter(p => p && p.id !== prodId);
    window.state = state;
    saveStateToIDB(state);
    invalidatePerformanceCache();
    if ((role === 'admin' || role === 'master_admin') && typeof triggerAutoPcBackup === 'function') {
        triggerAutoPcBackup('product_delete');
    }

    if (!_firebaseInitialized || !window.firebaseDB) {
        if (typeof initFirebaseSync === 'function') initFirebaseSync();
    }

    const isOfflineNow = (typeof navigator !== 'undefined' && navigator.onLine === false) || !_firebaseInitialized || !window.firebaseDB || !_firebaseConnected;
    if (isOfflineNow) {
        enqueueOfflineOp({ type: 'delete_product', prodId, payload: { deletedAt: Date.now() }, ts: Date.now() });
        showCloudSyncToast('<i class="fa-solid fa-trash-can"></i> Offline Deleted — Net આવતા જ Cloud થી હટશે!', 'info');
        return 'queued';
    }

    const fbKey = _productFirebaseKeys.get(prodId);
    _productFirebaseKeys.delete(prodId);
    try {
        await _runWithTimeout(window.firebaseDB.ref("bms_state/deletedProductIds").set(JSON.parse(JSON.stringify(state.deletedProductIds))), 3500);
        if (fbKey) {
            await _runWithTimeout(window.firebaseDB.ref(`bms_state/products/${fbKey}`).remove(), 3500);
        }
        if (fbKey !== prodId) {
            window.firebaseDB.ref(`bms_state/products/${prodId}`).remove().catch(() => {});
        }
        removeOfflineProductOp(prodId);
        showCloudSyncToast('<i class="fa-solid fa-trash-can"></i> Product Deleted Live!', 'success');
        return 'live';
    } catch (err) {
        console.warn("Atomic product delete queued offline:", err);
        enqueueOfflineOp({ type: 'delete_product', prodId, payload: { deletedAt: Date.now() }, ts: Date.now() });
        showCloudSyncToast('<i class="fa-solid fa-trash-can"></i> Offline Deleted — Auto-Sync થશે!', 'info');
        return 'queued';
    }
}
window.cloudDeleteProduct = cloudDeleteProduct;

function cloudRecordActivity(entry) {
    if (!entry || !entry.id) return Promise.resolve(false);
    saveStateToIDB(state);
    if (!_firebaseInitialized || !window.firebaseDB) return Promise.resolve(false);
    const cleanEntry = JSON.parse(JSON.stringify(entry));
    return window.firebaseDB.ref("bms_state/dealerActivities").transaction((currentActs) => {
        const list = Array.isArray(currentActs) ? currentActs.filter(Boolean) : (currentActs ? Object.values(currentActs).filter(Boolean) : []);
        if (!list.some(a => a && a.id === cleanEntry.id)) {
            list.unshift(cleanEntry);
        }
        if (list.length > 250) list.length = 250;
        return list;
    }).catch(err => {
        console.warn("Atomic activity log error:", err);
        return false;
    });
}
window.cloudRecordActivity = cloudRecordActivity;

function pushSectionsToFirebase(sectionsArr = [], fromFlush = false) {
    if (_isSyncingFromRemote) return;
    const role = getPortalRole();

    // RULE 1: Dealer Portal NEVER overwrites bms_state or products/merchants/ledger!
    if (role === 'dealer') {
        console.warn("Blocked whole-state cloud write from Dealer Portal (Read-Only catalog protection).");
        return;
    }

    // Queue non-product admin edits if offline or waiting for initial cloud load
    const isOfflineNow = (typeof navigator !== 'undefined' && navigator.onLine === false) || !_firebaseInitialized || !window.firebaseDB || !_firebaseConnected;
    if ((role === 'admin' || role === 'master_admin') && (!fromFlush && (isOfflineNow || !_hasLoadedFromCloud))) {
        const queuedSecs = (Array.isArray(sectionsArr) && sectionsArr.length > 0)
            ? Array.from(new Set(sectionsArr))
            : Array.from(_pendingCloudSections);
        _pendingCloudSections.clear();
        const sectionData = {};
        const snapKeys = queuedSecs.length > 0
            ? queuedSecs.filter(k => k && k !== 'products')
            : ['categories', 'categoryTree', 'subSubCategoryTree', 'categoryMeta', 'qualityGrades', 'specTemplates', 'merchants', 'ledger', 'offers', 'settings', 'homeBanners', 'homeCategoryCards'];
        snapKeys.forEach(k => {
            if (state && state[k] !== undefined) {
                sectionData[k] = JSON.parse(JSON.stringify(state[k]));
            }
        });
        enqueueOfflineOp({ type: 'save_sections', payload: { sections: queuedSecs.length > 0 ? queuedSecs : snapKeys, sectionData }, ts: Date.now() });
        return;
    }

    if (!_firebaseInitialized || !window.firebaseDB || !_hasLoadedFromCloud) {
        return;
    }

    try {
        if (role === 'staff') {
            if (state.orders) window.firebaseDB.ref("bms_state/orders").set(JSON.parse(JSON.stringify(state.orders)));
            if (state.dealerRequests) window.firebaseDB.ref("bms_state/dealerRequests").set(JSON.parse(JSON.stringify(state.dealerRequests)));
            if (state.products && Array.isArray(state.products)) {
                const stockMap = {};
                state.products.forEach(p => { if (p && p.id) stockMap[p.id] = (p.stock || 0); });
                window.firebaseDB.ref("bms_state/products").once('value').then(snap => {
                    const cProds = snap.val();
                    if (cProds && Array.isArray(cProds)) {
                        cProds.forEach(cp => {
                            if (cp && cp.id && stockMap[cp.id] !== undefined) cp.stock = stockMap[cp.id];
                        });
                        window.firebaseDB.ref("bms_state/products").set(cProds);
                    }
                }).catch(() => {});
            }
            return;
        }

        // Admin / Master Admin Section-Wise Push (prevents 7.92MB monolithic overwrite & protects live dealer orders)
        const targetSections = (Array.isArray(sectionsArr) && sectionsArr.length > 0)
            ? Array.from(new Set(sectionsArr))
            : Array.from(_pendingCloudSections);
        _pendingCloudSections.clear();

        if (targetSections.length > 0) {
            targetSections.forEach(sec => {
                if (state[sec] === undefined) return;
                const cleanSec = JSON.parse(JSON.stringify(state[sec]));
                window.firebaseDB.ref(`bms_state/${sec}`).set(cleanSec).catch(err => {
                    console.warn(`Cloud sync error for section ${sec}:`, err);
                });
            });
            return;
        }

        // General Admin save without explicit section list: push non-product sections safely
        // ('products' is NEVER blindly overwritten by unrelated saves — products use atomic cloudSaveProduct/cloudPatchProduct)
        const childKeys = [
            'categories', 'categoryTree', 'subSubCategoryTree', 'categoryMeta', 'qualityGrades', 'specTemplates',
            'merchants', 'ledger', 'offers', 'settings',
            'homeBanners', 'homeCategoryCards', 'dealerActivities', 'otpRequests',
            'deletedProductIds', 'deletedMerchantIds', 'deletedOrderIds', 'deletedDealerRequestIds'
        ];
        childKeys.forEach(k => {
            if (state[k] !== undefined) {
                window.firebaseDB.ref(`bms_state/${k}`).set(JSON.parse(JSON.stringify(state[k]))).catch(() => {});
            }
        });

        if (state.orders !== undefined) {
            const localOrders = JSON.parse(JSON.stringify(state.orders));
            const delOrderIds = Array.isArray(state.deletedOrderIds) ? state.deletedOrderIds : [];
            window.firebaseDB.ref("bms_state/orders").transaction((remoteOrders) => {
                const rList = Array.isArray(remoteOrders) ? remoteOrders.filter(Boolean) : [];
                const mergedMap = new Map();
                // Keep remote orders not explicitly deleted in Admin
                rList.forEach(ro => {
                    if (ro && ro.id && !delOrderIds.includes(ro.id)) mergedMap.set(ro.id, ro);
                });
                // Apply Admin's updated/created orders
                localOrders.forEach(lo => {
                    if (lo && lo.id && !delOrderIds.includes(lo.id)) mergedMap.set(lo.id, lo);
                });
                return Array.from(mergedMap.values());
            }).catch(() => {});
        }

        if (state.dealerRequests !== undefined) {
            const localReqs = JSON.parse(JSON.stringify(state.dealerRequests));
            const delReqIds = Array.isArray(state.deletedDealerRequestIds) ? state.deletedDealerRequestIds : [];
            window.firebaseDB.ref("bms_state/dealerRequests").transaction((remoteReqs) => {
                const rList = Array.isArray(remoteReqs) ? remoteReqs.filter(Boolean) : [];
                const mergedMap = new Map();
                rList.forEach(rr => {
                    if (rr && rr.id && !delReqIds.includes(rr.id)) mergedMap.set(rr.id, rr);
                });
                localReqs.forEach(lr => {
                    if (lr && lr.id && !delReqIds.includes(lr.id)) mergedMap.set(lr.id, lr);
                });
                return Array.from(mergedMap.values());
            }).catch(() => {});
        }
    } catch (e) {
        console.error("Error pushing sections to Firebase:", e);
    }
}

const debouncedCloudPush = debounce(() => {
    pushSectionsToFirebase();
}, 600);

function instantCloudPush(sections = []) {
    pushSectionsToFirebase(sections);
}
window.instantCloudPush = instantCloudPush;

function syncToCloud(immediate = false, sections = []) {
    if (_isSyncingFromRemote) return;
    if (isDealerPortal()) return; // Hard block: Dealer Portal uses atomic cloud* helpers only
    if (Array.isArray(sections)) {
        sections.forEach(s => _pendingCloudSections.add(s));
    } else if (typeof sections === 'string' && sections) {
        _pendingCloudSections.add(sections);
    }
    if (immediate) {
        instantCloudPush(Array.from(_pendingCloudSections));
    } else {
        debouncedCloudPush();
    }
}
window.syncToCloud = syncToCloud;

function loadState() {
    const role = getPortalRole();
    const isReadOnlyCatalogRole = (role === 'dealer' || role === 'staff');

    // Never wipe already-loaded memory state back to empty defaults when loadState() is re-invoked after boot
    const alreadyHasData = _hasLoadedFromCloud || (state && ((Array.isArray(state.products) && state.products.length > 0) || (Array.isArray(state.merchants) && state.merchants.length > 0)));
    if (alreadyHasData) {
        hydrateFromIDBOnBoot();
        initFirebaseSync();
        return;
    }

    // Only read legacy localStorage if it exists, otherwise start clean and hydrate from IndexedDB + Firebase
    const saved = localStorage.getItem("bms_state");
    if (saved) {
        try {
            state = JSON.parse(saved);
            normalizeLoadedState(state);
            if (!isReadOnlyCatalogRole && typeof reconcileDispatchedOrdersToLedger === 'function') {
                reconcileDispatchedOrdersToLedger(state);
            }
        } catch (e) {
            console.error("Error loading state from localStorage", e);
            initStateDefaults(true);
        }
    } else {
        // Initialize clean lightweight structure (no stale DEFAULT_PRODUCTS overwrite) while IndexedDB + Firebase load
        initStateDefaults(true);
        _awaitingInitialSync = true;
    }

    if (role === 'staff' && typeof sanitizeStaffData === 'function') {
        sanitizeStaffData(state);
    }
    invalidatePerformanceCache();

    window.state = state;
    // Hydrate full cached state & persistent offline sync queue from IndexedDB, then connect Firebase listener
    loadOfflineQueueFromIDB();
    hydrateFromIDBOnBoot();
    initFirebaseSync();
}

function initStateDefaults(skipSave = false) {
    const defaultMeta = {};
    Object.keys(DEFAULT_CATEGORY_TREE).forEach(c => {
        defaultMeta[c] = { isPublic: true };
    });
    state = {
        subSubCategoryTree: JSON.parse(JSON.stringify(DEFAULT_SUB_SUB_CATEGORY_TREE)),
        categoryTree: DEFAULT_CATEGORY_TREE,
        categories: Object.keys(DEFAULT_CATEGORY_TREE),
        categoryMeta: defaultMeta,
        products: skipSave ? [] : [...DEFAULT_PRODUCTS],
        merchants: skipSave ? [] : [...DEFAULT_MERCHANTS],
        offers: skipSave ? [] : [
            {
                id: "offer-1",
                productId: "prod-1",
                model: "One Piece Closet - Rimless Tornado 4D",
                category: "Ceramic Sanitary Ware",
                regularPrice: 4200,
                offerPrice: 3200,
                billRate: 1500,
                minQty: 10,
                badge: "Special Bulk Offer",
                description: "Minimum 10 pcs quantity required for offer rate.",
                active: true
            }
        ],
        orders: [],
        ledger: [],
        settings: { ...DEFAULT_SETTINGS },
        homeBanners: [...DEFAULT_HOME_BANNERS],
        homeCategoryCards: [...DEFAULT_HOME_CATEGORY_CARDS],
        dealerRequests: [],
        dealerActivities: [],
        otpRequests: []
    };
    if (!skipSave) {
        saveState();
    }
}

function saveState(sections = []) {
    const role = getPortalRole();
    if (role === 'admin' || role === 'master_admin') {
        _localAdminWriteOccurred = true;
    }
    window.state = state;

    // Store full state (including all photos) in IndexedDB cleanly without 5MB cap
    saveStateToIDB(state);

    // Avoid synchronous 14MB+ JSON.stringify on every save (IndexedDB already stores full state)
    try {
        if (!Array.isArray(state.products) || state.products.length <= 25) {
            const raw = JSON.stringify(state);
            if (raw.length < 3800000) {
                localStorage.setItem("bms_state", raw);
            } else {
                localStorage.removeItem("bms_state");
            }
        } else {
            localStorage.removeItem("bms_state");
        }
    } catch (e) {
        try { localStorage.removeItem("bms_state"); } catch (err) {}
    }

    invalidatePerformanceCache();
    syncToCloud(false, sections);
    if ((role === 'admin' || role === 'master_admin') && typeof triggerAutoPcBackup === 'function') {
        triggerAutoPcBackup('save');
    }
}

function migrateProductCategories() {
    if (isDealerPortal()) return;
    (state.products || []).forEach(p => {
        if (!p) return;
        let changed = false;
        if (p.category === 'Steel Sink') {
            p.category = 'Kitchen Sinks';
            p.subcategory = 'Stainless Steel Sink';
            p.subCategory = 'Stainless Steel Sink';
            changed = true;
        } else if (p.category === 'Handmade Sink') {
            p.category = 'Kitchen Sinks';
            p.subcategory = 'Handmade 304 Sink';
            p.subCategory = 'Handmade 304 Sink';
            changed = true;
        } else if (p.category === 'Quartz Sink') {
            p.category = 'Kitchen Sinks';
            p.subcategory = 'Quartz Granite Sink';
            p.subCategory = 'Quartz Granite Sink';
            changed = true;
        }
        if (changed && p.id && typeof cloudPatchProduct === 'function') {
            cloudPatchProduct(p.id, { category: p.category, subcategory: p.subcategory, subCategory: p.subCategory });
        }
    });
}

// Dynamic Quality Grade definitions & shared helpers
const DEFAULT_QUALITY_GRADES = [
    { name: 'Premium', sublabel: 'પ્રીમિયમ - શોરૂમ', icon: '⭐', bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', locked: true },
    { name: 'ROK', sublabel: 'સ્ટાન્ડર્ડ', icon: '🔹', bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', locked: false },
    { name: 'STD', sublabel: 'પ્રોજેક્ટ લૉટ', icon: '🔸', bg: '#ffedd5', color: '#c2410c', border: '#fed7aa', locked: false },
    { name: 'Commercial', sublabel: 'કોમર્શિયલ', icon: '🔻', bg: '#fee2e2', color: '#dc2626', border: '#fca5a5', locked: false }
];
window.DEFAULT_QUALITY_GRADES = DEFAULT_QUALITY_GRADES;

const QUALITY_GRADES = DEFAULT_QUALITY_GRADES.map(g => g.name);
window.QUALITY_GRADES = QUALITY_GRADES;

function getQualityGradesList() {
    const base = (typeof state !== 'undefined' && state && Array.isArray(state.qualityGrades) && state.qualityGrades.length > 0)
        ? state.qualityGrades.filter(g => g && g.name && String(g.name).trim() !== '')
        : DEFAULT_QUALITY_GRADES;
    const list = base.map(g => ({
        name: String(g.name).trim(),
        sublabel: g.sublabel ? String(g.sublabel).trim() : '',
        icon: g.icon || '🏷️',
        bg: g.bg || '#f3e8ff',
        color: g.color || '#7e22ce',
        border: g.border || '#d8b4fe',
        locked: !!g.locked
    }));
    // Auto-include any legacy/unlisted grade name referenced by existing products
    if (typeof state !== 'undefined' && state && Array.isArray(state.products)) {
        const known = new Set(list.map(x => x.name.toLowerCase()));
        state.products.forEach(p => {
            const pg = p && p.grade ? String(p.grade).trim() : '';
            if (pg && !known.has(pg.toLowerCase())) {
                known.add(pg.toLowerCase());
                list.push({ name: pg, sublabel: '', icon: '🏷️', bg: '#f3e8ff', color: '#7e22ce', border: '#d8b4fe', locked: false });
            }
        });
    }
    window.QUALITY_GRADES = list.map(g => g.name);
    return list;
}
window.getQualityGradesList = getQualityGradesList;

function getQualityGradeConfig(gradeName) {
    const target = String(gradeName || '').trim();
    const list = getQualityGradesList();
    if (!target) return list[0] || DEFAULT_QUALITY_GRADES[0];
    const found = list.find(g => g.name.toLowerCase() === target.toLowerCase());
    if (found) return found;
    return { name: target, sublabel: '', icon: '🏷️', bg: '#f3e8ff', color: '#7e22ce', border: '#d8b4fe', locked: false };
}
window.getQualityGradeConfig = getQualityGradeConfig;

function getQualityGradeBadgeHtml(gradeName, fontSize = '0.72rem') {
    const cfg = getQualityGradeConfig(gradeName || (getQualityGradesList()[0] && getQualityGradesList()[0].name) || 'Premium');
    const safeName = String(cfg.name || 'Premium').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return `<span class="badge" style="display:inline-block; background:${cfg.bg}; color:${cfg.color}; border:1px solid ${cfg.border}; font-weight:800; font-size:${fontSize}; border-radius:4px; padding:1px 6px;">${cfg.icon} ${safeName}</span>`;
}
window.getQualityGradeBadgeHtml = getQualityGradeBadgeHtml;

// Helper: Get allowed grades for a merchant (always includes primary/first grade such as Premium)
function getMerchantAllowedGrades(merchant) {
    const gradesList = getQualityGradesList();
    const defaultPrimary = (gradesList[0] && gradesList[0].name) ? gradesList[0].name : 'Premium';
    if (!merchant || !merchant.allowedGrades || !Array.isArray(merchant.allowedGrades) || merchant.allowedGrades.length === 0) {
        return [defaultPrimary];
    }
    if (!merchant.allowedGrades.some(g => String(g || '').toLowerCase() === defaultPrimary.toLowerCase())) {
        return [defaultPrimary, ...merchant.allowedGrades];
    }
    return merchant.allowedGrades;
}
window.getMerchantAllowedGrades = getMerchantAllowedGrades;

// Helper: Check if a product's quality grade is allowed for a merchant
function isProductGradeAllowed(merchant, prod) {
    if (!prod) return false;
    const gradesList = getQualityGradesList();
    const defaultPrimary = (gradesList[0] && gradesList[0].name) ? gradesList[0].name : 'Premium';
    const prodGrade = prod.grade || defaultPrimary;
    const allowed = getMerchantAllowedGrades(merchant);
    return allowed.some(g => String(g || '').trim().toLowerCase() === String(prodGrade).trim().toLowerCase());
}
window.isProductGradeAllowed = isProductGradeAllowed;

// Helper: Check if a product is 'As Per Order' (ઓર્ડર મુજબ)
function isProductAsPerOrder(prod) {
    if (typeof state !== 'undefined' && state.settings && state.settings.allAsPerOrder) {
        return true;
    }
    return !!(prod && (prod.availabilityMode === 'order' || prod.asPerOrder));
}
window.isProductAsPerOrder = isProductAsPerOrder;

// Shared Variant & Cart Key Helpers
function getProductVariantsList(product) {
    if (!product || !Array.isArray(product.variants)) return [];
    return product.variants.filter(v => v && v.name && String(v.name).trim() !== '');
}
window.getProductVariantsList = getProductVariantsList;

function getProductVariant(product, variantId) {
    const list = getProductVariantsList(product);
    if (list.length === 0) return null;
    if (!variantId) return list[0];
    return list.find(v => v.id === variantId || v.name === variantId) || list[0];
}
window.getProductVariant = getProductVariant;

function buildCartKey(prodId, unit = 'pcs', variantId = null) {
    if (!prodId) return '';
    const u = unit || 'pcs';
    if (variantId) return `${prodId}:${u}::v::${variantId}`;
    const prod = (typeof state !== 'undefined' && state.products) ? state.products.find(p => p.id === prodId) : null;
    const isDual = prod && (prod.packagingType === 'dual' || (prod.boxQty && prod.boxQty > 1));
    return isDual ? `${prodId}:${u}` : prodId;
}
window.buildCartKey = buildCartKey;

// Shared Cart Key Parser for Standard, Dual Unit, Variant & Special Offer items
function parseCartKey(cartKey) {
    if (!cartKey) return { prodId: '', unit: 'pcs', variantId: null, isOffer: false, offerId: null, cartKey: '' };
    if (typeof cartKey === 'string' && cartKey.startsWith('offer:')) {
        const parts = cartKey.split(':');
        const offerId = parts[1] || '';
        const unit = parts[2] || 'pcs';
        return { prodId: offerId, unit: unit, variantId: null, isOffer: true, offerId: offerId, cartKey: cartKey };
    }

    let basePart = String(cartKey);
    let variantId = null;
    if (basePart.includes('::v::')) {
        const splitV = basePart.split('::v::');
        basePart = splitV[0];
        variantId = splitV[1] || null;
    }

    if (basePart.includes(':')) {
        const parts = basePart.split(':');
        return {
            prodId: parts[0],
            unit: parts[1] || 'pcs',
            variantId: variantId,
            isOffer: false,
            offerId: null,
            cartKey: cartKey
        };
    }

    const prod = (typeof state !== 'undefined' && state.products) ? state.products.find(p => p.id === basePart) : null;
    const isDual = prod && (prod.packagingType === 'dual' || (prod.boxQty && prod.boxQty > 1));
    const activeUnit = isDual ? ((typeof window !== 'undefined' && window.dealerCardUnits && window.dealerCardUnits[basePart]) || 'box') : 'pcs';

    const variants = getProductVariantsList(prod);
    if (!variantId && variants.length > 0) {
        variantId = (typeof window !== 'undefined' && window.dealerCardVariants && window.dealerCardVariants[basePart]) || variants[0].id;
    }

    const normalizedKey = variantId
        ? `${basePart}:${activeUnit}::v::${variantId}`
        : (isDual ? `${basePart}:${activeUnit}` : basePart);

    return { prodId: basePart, unit: activeUnit, variantId: variantId, isOffer: false, offerId: null, cartKey: normalizedKey };
}
window.parseCartKey = parseCartKey;

// Robust date parser (handles DD/MM/YYYY, DD.MM.YYYY, YYYY-MM-DD, timestamp)
function parseDateToTs(dStr) {
    if (!dStr) return 0;
    if (typeof dStr === 'number') return dStr;
    if (dStr.includes('/')) {
        const p = dStr.split('/');
        if (p.length === 3) return new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0])).getTime();
    }
    if (dStr.includes('.')) {
        const p = dStr.split('.');
        if (p.length === 3) return new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0])).getTime();
    }
    if (dStr.includes('-')) {
        const p = dStr.split('-');
        if (p.length === 3) {
            if (p[0].length === 4) return new Date(parseInt(p[0]), parseInt(p[1]) - 1, parseInt(p[2])).getTime();
            else return new Date(parseInt(p[2]), parseInt(p[1]) - 1, parseInt(p[0])).getTime();
        }
    }
    return new Date(dStr).getTime() || 0;
}
window.parseDateToTs = parseDateToTs;

// Calculate performance metrics for any merchant
function getMerchantPerformance(merchant) {
    if (!merchant) return null;
    const isMasterAdmin = (typeof window !== 'undefined' && (window.location.pathname.includes('master_admin.html') || (document && document.title && document.title.includes('Master Admin')) || window.IS_MASTER_ADMIN === true));
    const cacheKey = (merchant.id || merchant.name) + '_' + (merchant.orderCycleDays || 15) + '_' + (merchant.creditDays || 30) + '_' + (isMasterAdmin ? 'master' : 'admin');
    if (typeof _perfCache !== 'undefined' && _perfCache.has(cacheKey)) {
        return _perfCache.get(cacheKey);
    }
    const allOrders = (typeof state !== 'undefined' && state.orders) ? state.orders : [];
    const orders = allOrders.filter(o => o.merchantId === merchant.id && o.status !== 'Cancelled');
    
    // Sort descending by date
    orders.sort((a, b) => {
        const tsA = a.timestamp || parseDateToTs(a.date);
        const tsB = b.timestamp || parseDateToTs(b.date);
        return tsB - tsA;
    });

    const totalOrders = orders.length;
    // In Admin Portal: ONLY official billing (totalBill) is counted. Cash is strictly omitted.
    const totalBusiness = orders.reduce((sum, o) => sum + (o.totalBill || 0) + (isMasterAdmin ? (o.totalCash || 0) : 0), 0);

    let lastOrder = null;
    let lastOrderDate = null;
    let daysSinceLastOrder = null;
    let lastOrderStatus = 'None';
    let lastOrderEstReady = null;

    if (orders.length > 0) {
        lastOrder = orders[0];
        lastOrderDate = lastOrder.date;
        lastOrderStatus = lastOrder.status || 'Pending';
        lastOrderEstReady = lastOrder.estimatedReadyDate || null;
        const ts = lastOrder.timestamp || parseDateToTs(lastOrder.date);
        if (ts > 0) {
            daysSinceLastOrder = Math.max(0, Math.floor((Date.now() - ts) / (1000 * 60 * 60 * 24)));
        }
    }

    // Helper to get dispatch timestamp
    const getDispatchTs = (ord) => {
        if (ord.dispatchTimestamp) return ord.dispatchTimestamp;
        if (ord.timeline && Array.isArray(ord.timeline)) {
            const dispEvt = ord.timeline.find(e => e.status === 'Dispatched');
            if (dispEvt && dispEvt.timestamp) return dispEvt.timestamp;
        }
        if (ord.dispatchDate) return parseDateToTs(ord.dispatchDate);
        return ord.timestamp || parseDateToTs(ord.date);
    };

    const getDispatchDateStr = (ord) => {
        if (ord.dispatchDate) return ord.dispatchDate;
        if (ord.timeline && Array.isArray(ord.timeline)) {
            const dispEvt = ord.timeline.find(e => e.status === 'Dispatched');
            if (dispEvt && dispEvt.timestamp) {
                const d = new Date(dispEvt.timestamp);
                return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
            }
        }
        return ord.date;
    };

    // Ledger balance & payment tracking
    const allLedger = (typeof state !== 'undefined' && state.ledger) ? state.ledger : [];
    const ledger = allLedger.filter(l => l.merchantId === merchant.id);
    let totalDebit = 0;
    let totalCredit = 0;
    let lastPaymentDate = null;
    let daysSinceLastPayment = null;

    const payments = ledger.filter(l => (parseFloat(l.credit) || (l.txnType === 'Credit' ? (l.whiteAmount || 0) + (isMasterAdmin ? (l.blackAmount || 0) : 0) : 0)) > 0);
    payments.sort((a, b) => (b.timestamp || parseDateToTs(b.date)) - (a.timestamp || parseDateToTs(a.date)));
    if (payments.length > 0) {
        lastPaymentDate = payments[0].date;
        const pTs = payments[0].timestamp || parseDateToTs(payments[0].date);
        if (pTs > 0) {
            daysSinceLastPayment = Math.max(0, Math.floor((Date.now() - pTs) / (1000 * 60 * 60 * 24)));
        }
    }

    // Opening balances
    const opWhite = parseFloat(merchant.openingBalanceWhite) || 0;
    const opBlack = isMasterAdmin ? (parseFloat(merchant.openingBalanceBlack) || 0) : 0;
    totalDebit += (opWhite + opBlack);

    ledger.forEach(l => {
        const isCredit = l.txnType === 'Credit';
        const dAmt = (!isCredit ? ((l.whiteAmount || 0) + (isMasterAdmin ? (l.blackAmount || 0) : 0)) : 0);
        const cAmt = (isCredit ? ((l.whiteAmount || 0) + (isMasterAdmin ? (l.blackAmount || 0) : 0)) : 0);
        totalDebit += dAmt;
        totalCredit += cAmt;
    });
    const balance = totalDebit - totalCredit;

    const allowedCreditDays = parseInt(merchant.creditDays, 10) || 30;

    // Track Dispatched Orders with FIFO Smart Aging
    const dispatchedOrders = orders.filter(o => o.status === 'Dispatched' || o.status === 'Delivered');
    let lastDispatchedOrder = null;
    let lastDispatchedDate = null;
    let daysSinceLastDispatch = null;

    let oldestUnpaidOrder = null;
    let oldestUnpaidDate = null;
    let daysSinceOldestDispatch = null;
    let oldestUnpaidAmount = 0;
    let unpaidDispatches = [];
    let overdueDispatches = [];
    let overdueAmount = 0;
    let isOverdue = false;
    let overdueDays = 0;

    if (dispatchedOrders.length > 0) {
        // Sort descending to obtain the latest dispatched order
        dispatchedOrders.sort((a, b) => getDispatchTs(b) - getDispatchTs(a));
        lastDispatchedOrder = dispatchedOrders[0];
        lastDispatchedDate = getDispatchDateStr(lastDispatchedOrder);
        const latestTs = getDispatchTs(lastDispatchedOrder);
        if (latestTs > 0) {
            daysSinceLastDispatch = Math.max(0, Math.floor((Date.now() - latestTs) / (1000 * 60 * 60 * 24)));
        }

        // FIFO Matching: Sort chronological (oldest dispatch first)
        const fifoDispatches = [...dispatchedOrders].sort((a, b) => getDispatchTs(a) - getDispatchTs(b));
        let remainingCredit = Math.max(0, totalCredit);

        fifoDispatches.forEach(ord => {
            const ordAmt = (ord.totalBill || 0) + (isMasterAdmin ? (ord.totalCash || 0) : 0);
            if (remainingCredit >= ordAmt) {
                remainingCredit -= ordAmt;
                // Dispatched load fully cleared by prior credits
            } else {
                const unpaid = ordAmt - remainingCredit;
                remainingCredit = 0;
                const dTs = getDispatchTs(ord);
                const dAge = dTs > 0 ? Math.max(0, Math.floor((Date.now() - dTs) / (1000 * 60 * 60 * 24))) : 0;
                const isOrdOverdue = balance > 50 && dAge > allowedCreditDays;

                const item = {
                    order: ord,
                    orderId: ord.id,
                    performerNo: ord.performerNo,
                    dispatchDate: getDispatchDateStr(ord),
                    dispatchTs: dTs,
                    totalAmount: ordAmt,
                    unpaidAmount: unpaid,
                    ageDays: dAge,
                    isOverdue: isOrdOverdue,
                    overdueDays: isOrdOverdue ? (dAge - allowedCreditDays) : 0
                };

                unpaidDispatches.push(item);
                if (isOrdOverdue) {
                    overdueDispatches.push(item);
                    overdueAmount += unpaid;
                }
            }
        });

        if (balance > 50 && unpaidDispatches.length > 0) {
            oldestUnpaidOrder = unpaidDispatches[0].order;
            oldestUnpaidDate = unpaidDispatches[0].dispatchDate;
            daysSinceOldestDispatch = unpaidDispatches[0].ageDays;
            oldestUnpaidAmount = unpaidDispatches[0].unpaidAmount;

            if (daysSinceOldestDispatch > allowedCreditDays) {
                isOverdue = true;
                overdueDays = daysSinceOldestDispatch - allowedCreditDays;
            }
            if (overdueAmount > balance) overdueAmount = balance;
        }
    }

    // Determine smart auto-rating using FIFO aging
    let grade = 'B';
    let gradeLabel = 'Grade B (Regular)';
    let gradeBadgeClass = 'badge-warning';

    if (totalOrders === 0) {
        grade = 'New';
        gradeLabel = 'New Party';
        gradeBadgeClass = 'badge-secondary';
    } else if (daysSinceLastOrder !== null && daysSinceLastOrder > 45) {
        grade = 'Dormant';
        gradeLabel = 'Dormant (Inactive)';
        gradeBadgeClass = 'badge-dark';
    } else if (isOverdue && overdueDays > 10) {
        grade = 'C';
        gradeLabel = 'Grade C (High Risk)';
        gradeBadgeClass = 'badge-danger';
    } else if (!isOverdue && (balance <= 50 || (daysSinceOldestDispatch !== null && daysSinceOldestDispatch <= allowedCreditDays))) {
        grade = 'A';
        gradeLabel = 'Grade A (VIP / Star)';
        gradeBadgeClass = 'badge-success';
    }

    const orderCycleDays = (merchant.orderCycleDays !== undefined && merchant.orderCycleDays !== null) ? parseInt(merchant.orderCycleDays, 10) : 15;

    let isOrderFollowupDue = false;
    let orderFollowupOverdueDays = 0;
    let orderFollowupStatus = "Active";

    if (orderCycleDays === 0) {
        orderFollowupStatus = "Project Party (Manual / Custom)";
        isOrderFollowupDue = false;
    } else if (daysSinceLastOrder === null) {
        isOrderFollowupDue = true;
        orderFollowupOverdueDays = 0;
        orderFollowupStatus = "No Orders Yet";
    } else if (daysSinceLastOrder > orderCycleDays) {
        isOrderFollowupDue = true;
        orderFollowupOverdueDays = daysSinceLastOrder - orderCycleDays;
        orderFollowupStatus = `Due: ${orderFollowupOverdueDays}d late`;
    } else {
        isOrderFollowupDue = false;
        const remaining = orderCycleDays - daysSinceLastOrder;
        orderFollowupStatus = `Active: ${remaining}d left`;
    }

    const perfResult = {
        merchant,
        totalOrders,
        totalBusiness,
        lastOrder,
        lastOrderDate,
        daysSinceLastOrder,
        lastOrderStatus,
        lastOrderEstReady,
        lastDispatchedOrder,
        lastDispatchedDate,
        daysSinceLastDispatch,
        oldestUnpaidOrder,
        oldestUnpaidDate,
        daysSinceOldestDispatch,
        oldestUnpaidAmount,
        unpaidDispatches,
        overdueDispatches,
        overdueAmount,
        balance,
        lastPaymentDate,
        daysSinceLastPayment,
        allowedCreditDays,
        isOverdue,
        overdueDays,
        orderCycleDays,
        isOrderFollowupDue,
        orderFollowupOverdueDays,
        orderFollowupStatus,
        grade,
        gradeLabel,
        gradeBadgeClass
    };
    if (typeof _perfCache !== 'undefined') {
        _perfCache.set(cacheKey, perfResult);
    }
    return perfResult;
}
window.getMerchantPerformance = getMerchantPerformance;

// Currency Formatter
function fmtCur(num) {
    if (num === undefined || num === null) return '₹0';
    return '₹' + Number(num).toLocaleString('en-IN');
}

// Normalize Sub-Category Rule Key across category aliases
function getMerchantSubCatKey(catName, subCatName) {
    const normCat = (typeof normalizeCategoryName === 'function')
        ? normalizeCategoryName(catName || '')
        : String(catName || '').trim();
    const cleanSub = String(subCatName || '').trim();
    return `${normCat}::${cleanSub}`;
}
window.getMerchantSubCatKey = getMerchantSubCatKey;

// 4-Tier Adjustment Lookup (Priority 2: Sub-Category -> Priority 3: Category -> Priority 4: Global %)
function getMerchantAdjustmentForProduct(merchant, product) {
    if (!merchant || !product) return { pct: 0, sourceLevel: 'base', sourceLabel: 'Base Rate' };

    const rawCat = String(product.category || '').trim();
    const normCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(rawCat) : rawCat;
    const rawSub = String(product.subcategory || product.subCategory || '').trim();

    // 2. Sub-Category % override
    if (rawSub && merchant.subCategoryDiscounts && typeof merchant.subCategoryDiscounts === 'object') {
        const keysToTry = [
            `${rawCat}::${rawSub}`,
            `${normCat}::${rawSub}`
        ];
        for (let i = 0; i < keysToTry.length; i++) {
            const val = parseFloat(merchant.subCategoryDiscounts[keysToTry[i]]);
            if (!isNaN(val) && merchant.subCategoryDiscounts[keysToTry[i]] !== '' && merchant.subCategoryDiscounts[keysToTry[i]] !== null) {
                return {
                    pct: val,
                    sourceLevel: 'sub',
                    sourceLabel: `Sub-Cat ${val > 0 ? '+' : ''}${val}%`
                };
            }
        }
        // Case-insensitive fallback match on normalized category + subcategory
        const targetNormLow = `${normCat}::${rawSub}`.toLowerCase();
        const foundSubEntry = Object.entries(merchant.subCategoryDiscounts).find(([k, v]) => {
            if (v === '' || v === null || v === undefined || isNaN(parseFloat(v))) return false;
            const parts = String(k).split('::');
            const kCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(parts[0] || '') : (parts[0] || '').trim();
            const kSub = (parts[1] || '').trim();
            return `${kCat}::${kSub}`.toLowerCase() === targetNormLow;
        });
        if (foundSubEntry) {
            const val = parseFloat(foundSubEntry[1]);
            return {
                pct: val,
                sourceLevel: 'sub',
                sourceLabel: `Sub-Cat ${val > 0 ? '+' : ''}${val}%`
            };
        }
    }

    // 3. Category % override
    if (rawCat && merchant.categoryDiscounts && typeof merchant.categoryDiscounts === 'object') {
        const catKeysToTry = [rawCat, normCat];
        for (let i = 0; i < catKeysToTry.length; i++) {
            const val = parseFloat(merchant.categoryDiscounts[catKeysToTry[i]]);
            if (!isNaN(val) && merchant.categoryDiscounts[catKeysToTry[i]] !== '' && merchant.categoryDiscounts[catKeysToTry[i]] !== null) {
                return {
                    pct: val,
                    sourceLevel: 'cat',
                    sourceLabel: `Category ${val > 0 ? '+' : ''}${val}%`
                };
            }
        }
        const normLow = normCat.toLowerCase();
        const foundCatEntry = Object.entries(merchant.categoryDiscounts).find(([k, v]) => {
            if (v === '' || v === null || v === undefined || isNaN(parseFloat(v))) return false;
            const kCat = (typeof normalizeCategoryName === 'function') ? normalizeCategoryName(k) : String(k).trim();
            return kCat.toLowerCase() === normLow;
        });
        if (foundCatEntry) {
            const val = parseFloat(foundCatEntry[1]);
            return {
                pct: val,
                sourceLevel: 'cat',
                sourceLabel: `Category ${val > 0 ? '+' : ''}${val}%`
            };
        }
    }

    // 4. Global % fallback
    const gPct = parseFloat(merchant.globalDiscount);
    if (!isNaN(gPct) && gPct !== 0) {
        return {
            pct: gPct,
            sourceLevel: 'global',
            sourceLabel: `Global ${gPct > 0 ? '+' : ''}${gPct}%`
        };
    }

    return { pct: 0, sourceLevel: 'base', sourceLabel: 'Base Rate' };
}
window.getMerchantAdjustmentForProduct = getMerchantAdjustmentForProduct;

// Pricing calculation based on active merchant and 4-tier hierarchy (Custom -> Sub-Cat -> Category -> Global)
function getMerchantPricing(merchant, product, unit = 'pcs', variantId = null) {
    if (!product) return { price: 0, billRate: 0, pcsPrice: 0, pcsBillRate: 0, boxPrice: 0, boxBillRate: 0, unit: 'pcs', variantId: null, sourceLevel: 'base', sourceLabel: 'Base Rate', adjPct: 0 };
    
    let basePrice = product.price !== undefined ? product.price : (product.basePrice || 0);
    let billRate = product.billRate || 0;
    let baseBoxPrice = product.boxPrice !== undefined ? product.boxPrice : basePrice;
    let baseBoxBillRate = product.boxBillRate !== undefined ? product.boxBillRate : billRate;

    const activeVar = (typeof getProductVariantsList === 'function' && getProductVariantsList(product).length > 0)
        ? getProductVariant(product, variantId)
        : null;
    let hasVariantCustomPrice = false;
    if (activeVar) {
        const vPrice = parseFloat(activeVar.price);
        if (!isNaN(vPrice) && vPrice > 0) {
            hasVariantCustomPrice = true;
            basePrice = vPrice;
            if (product.boxPrice === undefined || product.boxPrice === null || product.boxPrice === '') {
                baseBoxPrice = vPrice;
            } else if (product.price > 0) {
                baseBoxPrice = Math.round((product.boxPrice / product.price) * vPrice);
            }
        }
        const vBill = parseFloat(activeVar.billRate);
        if (!isNaN(vBill) && activeVar.billRate !== '' && activeVar.billRate !== null && activeVar.billRate !== undefined) {
            billRate = vBill;
            if (product.boxBillRate === undefined || product.boxBillRate === null || product.boxBillRate === '') {
                baseBoxBillRate = vBill;
            } else if (product.billRate > 0) {
                baseBoxBillRate = Math.round((product.boxBillRate / product.billRate) * vBill);
            }
        }
    }

    let resPrice = basePrice;
    let resBillRate = billRate;
    let resBoxPrice = baseBoxPrice;
    let resBoxBillRate = baseBoxBillRate;

    let rateMeta = { pct: 0, sourceLevel: 'base', sourceLabel: 'Base Rate' };

    if (merchant) {
        const varSpecialKey = activeVar ? `${product.id}::v::${activeVar.id}` : null;
        const spec = (merchant.specialRates && varSpecialKey && merchant.specialRates[varSpecialKey])
            ? merchant.specialRates[varSpecialKey]
            : ((merchant.specialRates && merchant.specialRates[product.id] && !hasVariantCustomPrice) ? merchant.specialRates[product.id] : null);

        // 1. Check special product rates if defined (Priority 1)
        if (spec) {
            rateMeta = { pct: 0, sourceLevel: 'custom', sourceLabel: 'Custom Price' };
            if (spec.price !== undefined) resPrice = spec.price;
            if (spec.billRate !== undefined) resBillRate = spec.billRate;
            if (spec.boxPrice !== undefined) resBoxPrice = spec.boxPrice;
            else resBoxPrice = (product.boxPrice !== undefined ? product.boxPrice : resPrice);
            if (spec.boxBillRate !== undefined) resBoxBillRate = spec.boxBillRate;
            else resBoxBillRate = (product.boxBillRate !== undefined ? product.boxBillRate : resBillRate);
        } else {
            // 2/3/4. Sub-Category -> Category -> Global % Waterfall
            rateMeta = getMerchantAdjustmentForProduct(merchant, product);
            if (rateMeta.pct !== 0) {
                const factor = 1 + (rateMeta.pct / 100);
                resPrice = Math.round(basePrice * factor);
                resBillRate = Math.round(billRate * factor);
                resBoxPrice = Math.round(baseBoxPrice * factor);
                resBoxBillRate = Math.round(baseBoxBillRate * factor);
            }
        }

        // Bill Percentage / Full Bill: calculate bill rate
        if (merchant.billPercentage !== undefined && merchant.billPercentage !== null && merchant.billPercentage > 0 && (!spec || spec.billRate === undefined)) {
            resBillRate = Math.round(resPrice * (merchant.billPercentage / 100));
            resBoxBillRate = Math.round(resBoxPrice * (merchant.billPercentage / 100));
        } else if (merchant.hideAmount || merchant.fullBill || merchant.isFullBill) {
            resBillRate = resPrice;
            resBoxBillRate = resBoxPrice;
        }
    }

    const isBox = (unit === 'box' && product.boxQty && product.boxQty > 1);
    const activePrice = isBox ? resBoxPrice : resPrice;
    const activeBillRate = isBox ? resBoxBillRate : resBillRate;

    return {
        price: activePrice,
        billRate: activeBillRate,
        pcsPrice: resPrice,
        pcsBillRate: resBillRate,
        boxPrice: resBoxPrice,
        boxBillRate: resBoxBillRate,
        unit: isBox ? 'box' : 'pcs',
        variantId: activeVar ? activeVar.id : null,
        sourceLevel: rateMeta.sourceLevel,
        sourceLabel: rateMeta.sourceLabel,
        adjPct: rateMeta.pct
    };
}

// Modal Toggle Helpers - Single Click Instant Switch
function openModal(id) {
    // Close any currently active modals instantly to prevent double-backdrop click blocking
    const activeModals = document.querySelectorAll('.modal-overlay.active');
    activeModals.forEach(otherModal => {
        if (otherModal.id !== id) {
            otherModal.classList.remove('active');
            otherModal.style.display = 'none';
        }
    });

    const m = document.getElementById(id);
    if (m) {
        m.style.display = 'flex';
        m.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
}

// Close Modal
function closeModal(id) {
    const m = document.getElementById(id);
    if (m) {
        m.classList.remove('active');
        m.style.display = 'none';
        
        // Restore scrolling only if no other active modals are open
        const activeModals = document.querySelectorAll('.modal-overlay.active');
        if (activeModals.length === 0) {
            document.body.style.overflow = 'auto';
        }
    }
}
window.openModal = openModal;
window.closeModal = closeModal;

// Global Backdrop Click & Escape Key to Close Modals
if (typeof document !== 'undefined') {
    document.addEventListener('click', function(e) {
        if (e.target && e.target.classList && e.target.classList.contains('modal-overlay') && e.target.classList.contains('active')) {
            closeModal(e.target.id);
        }
    });

    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const activeModal = document.querySelector('.modal-overlay.active');
            if (activeModal && activeModal.id) {
                closeModal(activeModal.id);
            }
        }
    });
}

// =============================================
// SEARCHABLE SMART PARTY DROPDOWNS
// =============================================
// SEARCHABLE DROPDOWN WITH KEYPAD (ARROW KEYS + ENTER) SUPPORT
let activeDropdownIndex = { order: -1, ledger: -1, payment: -1 };

function openSearchableDropdown(type) {
    const listEl = document.getElementById(`${type}-merchant-dropdown-list`);
    if (!listEl) return;
    activeDropdownIndex[type] = -1;
    renderSearchableDropdownOptions(type, '');
    listEl.style.display = 'block';
}

function filterSearchableDropdown(type) {
    const inputEl = document.getElementById(`${type}-merchant-search`);
    const query = inputEl ? inputEl.value.trim().toLowerCase() : '';
    const listEl = document.getElementById(`${type}-merchant-dropdown-list`);
    if (listEl) listEl.style.display = 'block';
    activeDropdownIndex[type] = -1;
    renderSearchableDropdownOptions(type, query);
}

function renderSearchableDropdownOptions(type, query) {
    const listEl = document.getElementById(`${type}-merchant-dropdown-list`);
    if (!listEl) return;
    listEl.innerHTML = '';
    activeDropdownIndex[type] = -1;

    const merchants = state.merchants || [];
    let optionCount = 0;
    
    // For ledger, include 'All Merchants' option at top
    if (type === 'ledger' && (!query || 'all merchants'.includes(query) || 'badhi party'.includes(query))) {
        const allItem = document.createElement('div');
        const currIdx = optionCount++;
        allItem.className = 'searchable-dropdown-option';
        allItem.setAttribute('data-index', currIdx);
        allItem.setAttribute('data-is-all', 'true');
        allItem.style = 'padding:0.6rem 0.75rem; border-bottom:1px solid #e2e8f0; cursor:pointer; font-weight:700; color:#0e254f; background:#f8fafc; display:flex; justify-content:space-between; align-items:center; transition:background 0.15s;';
        allItem.innerHTML = `<span><i class="fa-solid fa-users"></i> All Merchants (બધી પાર્ટીઓ)</span> <span style="font-size:0.75rem; color:#64748b;">${merchants.length} Parties</span>`;
        allItem.onmousedown = (ev) => { ev.preventDefault(); selectSearchableParty('ledger', 'all', 'All Merchants'); };
        allItem.onclick = () => selectSearchableParty('ledger', 'all', 'All Merchants');
        allItem.onmouseenter = () => {
            activeDropdownIndex[type] = currIdx;
            updateDropdownHighlight(type);
        };
        listEl.appendChild(allItem);
    }

    const filtered = merchants.filter(m => {
        if (!query) return true;
        const name = (m.name || '').toLowerCase();
        const addr = (m.address || '').toLowerCase();
        const city = (m.city || '').toLowerCase();
        const phone = (m.phone || '').toLowerCase();
        const uid = (m.uid || '').toLowerCase();
        return name.includes(query) || addr.includes(query) || city.includes(query) || phone.includes(query) || uid.includes(query);
    });

    if (filtered.length === 0 && optionCount === 0) {
        listEl.innerHTML += `<div style="padding:0.8rem; text-align:center; color:#64748b; font-style:italic; font-size:0.85rem;"><i class="fa-solid fa-face-frown"></i> No party found matching "${query}"</div>`;
        return;
    }

    filtered.forEach(m => {
        const item = document.createElement('div');
        const currIdx = optionCount++;
        item.className = 'searchable-dropdown-option';
        item.setAttribute('data-index', currIdx);
        item.setAttribute('data-party-id', m.id);
        item.setAttribute('data-party-name', m.name);
        item.style = 'padding:0.55rem 0.75rem; border-bottom:1px solid #f1f5f9; cursor:pointer; display:flex; justify-content:space-between; align-items:center; transition:background 0.15s; background:#fff;';
        
        item.innerHTML = `
            <div>
                <div style="font-weight:700; color:#0e254f; font-size:0.88rem;">${m.name}</div>
                <div style="font-size:0.75rem; color:#64748b;">${m.city || m.address || ''} | +${m.phone || ''}</div>
            </div>
            <span style="font-size:0.7rem; background:#e2e8f0; color:#0e254f; font-weight:700; padding:0.15rem 0.4rem; border-radius:4px;">${m.uid || 'UID'}</span>
        `;
        item.onmousedown = (ev) => { ev.preventDefault(); selectSearchableParty(type, m.id, m.name); };
        item.onclick = () => selectSearchableParty(type, m.id, m.name);
        item.onmouseenter = () => {
            activeDropdownIndex[type] = currIdx;
            updateDropdownHighlight(type);
        };
        listEl.appendChild(item);
    });
}

function updateDropdownHighlight(type) {
    const listEl = document.getElementById(`${type}-merchant-dropdown-list`);
    if (!listEl) return;
    const options = listEl.querySelectorAll('.searchable-dropdown-option');
    const activeIdx = activeDropdownIndex[type];

    options.forEach((opt, idx) => {
        if (idx === activeIdx) {
            opt.classList.add('selected-dropdown-option');
            opt.style.background = '#dbeafe'; // Soft highlight blue
            opt.style.borderLeft = '4px solid #0e254f';
            opt.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else {
            opt.classList.remove('selected-dropdown-option');
            opt.style.background = (opt.getAttribute('data-is-all') === 'true') ? '#f8fafc' : '#ffffff';
            opt.style.borderLeft = 'none';
        }
    });
}

function handleSearchableDropdownKeydown(e, type) {
    const listEl = document.getElementById(`${type}-merchant-dropdown-list`);
    if (!listEl) return;

    if (listEl.style.display === 'none') {
        if (e.key === 'ArrowDown' || e.key === 'Enter') {
            e.preventDefault();
            openSearchableDropdown(type);
            return;
        }
    }

    const options = listEl.querySelectorAll('.searchable-dropdown-option');
    if (!options || options.length === 0) return;

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeDropdownIndex[type]++;
        if (activeDropdownIndex[type] >= options.length) {
            activeDropdownIndex[type] = 0; // Wrap to top
        }
        updateDropdownHighlight(type);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeDropdownIndex[type]--;
        if (activeDropdownIndex[type] < 0) {
            activeDropdownIndex[type] = options.length - 1; // Wrap to bottom
        }
        updateDropdownHighlight(type);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        let idx = activeDropdownIndex[type];
        if (idx < 0 || idx >= options.length) {
            idx = 0; // Default to first match if user just hit enter!
        }
        if (options[idx]) {
            options[idx].click();
        }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
        listEl.style.display = 'none';
        activeDropdownIndex[type] = -1;
    }
}

function selectSearchableParty(type, id, name) {
    const inputEl = document.getElementById(`${type}-merchant-search`);
    const hiddenEl = document.getElementById(type === 'payment' ? 'payment-merchant-id' : (type === 'order' ? 'order-merchant-select' : 'ledger-merchant-filter'));
    const listEl = document.getElementById(`${type}-merchant-dropdown-list`);

    if (inputEl) inputEl.value = name;
    if (hiddenEl) hiddenEl.value = id;
    if (listEl) listEl.style.display = 'none';
    activeDropdownIndex[type] = -1;

    if (type === 'order') {
        if (typeof onOrderMerchantSelect === 'function') onOrderMerchantSelect();
    } else if (type === 'ledger') {
        if (typeof renderLedger === 'function') renderLedger();
    }
}

// =============================================
// SEARCHABLE PRODUCT DROPDOWN WITH KEYPAD (ARROW KEYS + ENTER) SUPPORT
let activeProductDropdownIndex = { inward: -1, editorder: -1 };

function openSearchableProductDropdown(type) {
    const listEl = document.getElementById(`${type}-product-dropdown-list`);
    if (!listEl) return;
    activeProductDropdownIndex[type] = -1;
    renderSearchableProductDropdownOptions(type, '');
    listEl.style.display = 'block';
}

function filterSearchableProductDropdown(type) {
    const inputEl = document.getElementById(`${type}-product-search`);
    const query = inputEl ? inputEl.value.trim().toLowerCase() : '';
    const listEl = document.getElementById(`${type}-product-dropdown-list`);
    if (listEl) listEl.style.display = 'block';
    activeProductDropdownIndex[type] = -1;
    renderSearchableProductDropdownOptions(type, query);
}

function renderSearchableProductDropdownOptions(type, query) {
    const listEl = document.getElementById(`${type}-product-dropdown-list`);
    if (!listEl) return;
    listEl.innerHTML = '';
    activeProductDropdownIndex[type] = -1;

    const products = state.products || [];
    let optionCount = 0;

    const filtered = products.filter(p => {
        if (!query) return true;
        const model = (p.model || '').toLowerCase();
        const cat = (p.category || '').toLowerCase();
        const subcat = (p.subcategory || p.subCategory || '').toLowerCase();
        const colour = (p.colour || '').toLowerCase();
        const grade = (p.grade || '').toLowerCase();
        return model.includes(query) || cat.includes(query) || subcat.includes(query) || colour.includes(query) || grade.includes(query);
    });

    if (filtered.length === 0) {
        listEl.innerHTML = `<div style="padding:0.8rem; text-align:center; color:#64748b; font-style:italic; font-size:0.85rem;"><i class="fa-solid fa-face-frown"></i> No product found matching "${query}"</div>`;
        return;
    }

    filtered.forEach(p => {
        const item = document.createElement('div');
        const currIdx = optionCount++;
        const s = parseInt(p.stock || 0);
        const gradeCol = [p.grade, p.colour].filter(Boolean).join(' / ');
        const labelText = `${p.model} ${gradeCol ? `(${gradeCol})` : ''}`;

        item.className = 'searchable-product-option';
        item.setAttribute('data-index', currIdx);
        item.setAttribute('data-prod-id', p.id);
        item.setAttribute('data-prod-name', labelText);
        item.style = 'padding:0.5rem 0.75rem; border-bottom:1px solid #f1f5f9; cursor:pointer; display:flex; justify-content:space-between; align-items:center; transition:background 0.15s; background:#fff;';

        item.innerHTML = `
            <div style="flex:1; min-width:0; padding-right:0.5rem;">
                <div style="font-weight:700; color:#0e254f; font-size:0.85rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.model}</div>
                <div style="font-size:0.72rem; color:#64748b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.category || 'Uncategorized'}${gradeCol ? ` | ${gradeCol}` : ''}</div>
            </div>
            <div style="text-align:right; flex-shrink:0;">
                <span style="font-size:0.75rem; font-weight:700; color:${s <= 0 ? '#ef4444' : (s <= 15 ? '#ea580c' : '#0d9488')}; background:#f1f5f9; padding:0.15rem 0.45rem; border-radius:4px;">${s} pcs</span>
            </div>
        `;

        item.onmousedown = (ev) => { ev.preventDefault(); selectSearchableProduct(type, p.id, labelText); };
        item.onclick = () => selectSearchableProduct(type, p.id, labelText);
        item.onmouseenter = () => {
            activeProductDropdownIndex[type] = currIdx;
            updateProductDropdownHighlight(type);
        };
        listEl.appendChild(item);
    });
}

function updateProductDropdownHighlight(type) {
    const listEl = document.getElementById(`${type}-product-dropdown-list`);
    if (!listEl) return;
    const options = listEl.querySelectorAll('.searchable-product-option');
    const activeIdx = activeProductDropdownIndex[type];

    options.forEach((opt, idx) => {
        if (idx === activeIdx) {
            opt.classList.add('selected-dropdown-option');
            opt.style.background = '#ccfbf1'; // Soft highlight teal/cyan
            opt.style.borderLeft = '4px solid #0d9488';
            opt.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        } else {
            opt.classList.remove('selected-dropdown-option');
            opt.style.background = '#ffffff';
            opt.style.borderLeft = 'none';
        }
    });
}

function handleSearchableProductDropdownKeydown(e, type) {
    const listEl = document.getElementById(`${type}-product-dropdown-list`);
    if (!listEl) return;

    if (listEl.style.display === 'none') {
        if (e.key === 'ArrowDown' || e.key === 'Enter') {
            e.preventDefault();
            openSearchableProductDropdown(type);
            return;
        }
    }

    const options = listEl.querySelectorAll('.searchable-product-option');
    if (!options || options.length === 0) return;

    if (e.key === 'ArrowDown') {
        e.preventDefault();
        activeProductDropdownIndex[type]++;
        if (activeProductDropdownIndex[type] >= options.length) {
            activeProductDropdownIndex[type] = 0; // Wrap to top
        }
        updateProductDropdownHighlight(type);
    } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        activeProductDropdownIndex[type]--;
        if (activeProductDropdownIndex[type] < 0) {
            activeProductDropdownIndex[type] = options.length - 1; // Wrap to bottom
        }
        updateProductDropdownHighlight(type);
    } else if (e.key === 'Enter') {
        e.preventDefault();
        let idx = activeProductDropdownIndex[type];
        if (idx < 0 || idx >= options.length) {
            idx = 0; // Default to first match if user just hits enter!
        }
        if (options[idx]) {
            options[idx].click();
        }
    } else if (e.key === 'Escape' || e.key === 'Tab') {
        listEl.style.display = 'none';
        activeProductDropdownIndex[type] = -1;
    }
}

function selectSearchableProduct(type, id, label) {
    const inputEl = document.getElementById(`${type}-product-search`);
    const hiddenEl = document.getElementById(type === 'inward' ? 'inward-product-select' : 'edit-order-prod-select');
    const listEl = document.getElementById(`${type}-product-dropdown-list`);

    if (inputEl) inputEl.value = label;
    if (hiddenEl) hiddenEl.value = id;
    if (listEl) listEl.style.display = 'none';
    activeProductDropdownIndex[type] = -1;

    if (type === 'inward') {
        if (typeof onInwardProductChange === 'function') onInwardProductChange();
        const qtyInput = document.getElementById('inward-qty');
        if (qtyInput) {
            setTimeout(() => { qtyInput.focus(); qtyInput.select(); }, 50);
        }
    } else if (type === 'editorder') {
        if (typeof onEditOrderProductSelect === 'function') onEditOrderProductSelect();
        const qtyInput = document.getElementById('edit-order-add-qty');
        if (qtyInput) {
            setTimeout(() => { qtyInput.focus(); qtyInput.select(); }, 50);
        }
    }
}

// Close dropdowns on clicking outside
document.addEventListener('click', (e) => {
    ['payment', 'order', 'ledger'].forEach(type => {
        const searchInput = document.getElementById(`${type}-merchant-search`);
        const listEl = document.getElementById(`${type}-merchant-dropdown-list`);
        if (listEl && listEl.style.display !== 'none') {
            if (searchInput && !searchInput.contains(e.target) && !listEl.contains(e.target)) {
                listEl.style.display = 'none';
                activeDropdownIndex[type] = -1;
            }
        }
    });
    ['inward', 'editorder'].forEach(type => {
        const searchInput = document.getElementById(`${type}-product-search`);
        const listEl = document.getElementById(`${type}-product-dropdown-list`);
        if (listEl && listEl.style.display !== 'none') {
            if (searchInput && !searchInput.contains(e.target) && !listEl.contains(e.target)) {
                listEl.style.display = 'none';
                activeProductDropdownIndex[type] = -1;
            }
        }
    });
});

// Global keyboard navigation listener for any active search input
document.addEventListener('keydown', (e) => {
    ['order', 'ledger', 'payment'].forEach(type => {
        const searchInput = document.getElementById(`${type}-merchant-search`);
        if (searchInput && document.activeElement === searchInput) {
            handleSearchableDropdownKeydown(e, type);
        }
    });
    ['inward', 'editorder'].forEach(type => {
        const searchInput = document.getElementById(`${type}-product-search`);
        if (searchInput && document.activeElement === searchInput) {
            handleSearchableProductDropdownKeydown(e, type);
        }
    });
});

// Helper to sort category groups in orders
function getOrderedCategories(grouped) {
    if (!grouped) return [];
    const keys = Object.keys(grouped);
    const orderList = state.categories || Object.keys(DEFAULT_CATEGORY_TREE);
    if (!orderList || orderList.length === 0) return keys;
    return keys.sort((a, b) => {
        let idxA = orderList.indexOf(a);
        let idxB = orderList.indexOf(b);
        if (idxA === -1) idxA = 999;
        if (idxB === -1) idxB = 999;
        return idxA - idxB;
    });
}

function compressImage(file, maxWidth, maxHeight, quality) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                let width = img.width;
                let height = img.height;
                if (width > maxWidth) {
                    height = Math.round((height * maxWidth) / width);
                    width = maxWidth;
                }
                if (height > maxHeight) {
                    width = Math.round((width * maxHeight) / height);
                    height = maxHeight;
                }
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function getYouTubeEmbedUrl(url) {
    if (!url || typeof url !== 'string') return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? `https://www.youtube.com/embed/${match[2]}` : null;
}
window.getYouTubeEmbedUrl = getYouTubeEmbedUrl;

function uploadProductImage(id) {
    if (typeof openProductMediaModal === 'function') {
        openProductMediaModal(id);
        return;
    }
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.multiple = true;
    input.onchange = async (e) => {
        const files = Array.from(e.target.files).slice(0, 8); // increased limit to 8 photos
        if (files.length === 0) return;
        const p = state.products.find(x => x.id === id);
        if (!p) return;

        const loadedImages = [...(p.imagesBase64 || (p.imageBase64 ? [p.imageBase64] : []))];
        for (let i = 0; i < files.length; i++) {
            if (loadedImages.length >= 8) break;
            const compressedBase64 = await compressImage(files[i], 900, 900, 0.75);
            loadedImages.push(compressedBase64);
        }
        
        p.imageBase64 = loadedImages[0] || null;
        p.imagesBase64 = loadedImages;
        saveState();
        if (typeof renderStockTable === 'function') renderStockTable();
    };
    input.click();
}
window.uploadProductImage = uploadProductImage;


function viewTimeline(orderId) {
    if (!orderId && typeof lastSubmittedOrder !== 'undefined' && lastSubmittedOrder) {
        orderId = lastSubmittedOrder.id;
    }
    if (!orderId && typeof state !== 'undefined' && state.orders && state.orders.length > 0) {
        orderId = state.orders[state.orders.length - 1].id;
    }
    const order = (typeof state !== 'undefined' && state.orders) ? state.orders.find(o => o.id === orderId) : null;
    if (!order) return;
    
    let html = '';
    let timelineData = [];
    if (order.timeline && order.timeline.length > 0) {
        timelineData = order.timeline;
    } else {
        const cTime = parseInt(order.id.replace('ord-', '')) || Date.now();
        timelineData.push({ status: 'Pending', timestamp: cTime });
        if (order.status === 'Confirmed' || order.status === 'Dispatched' || order.status === 'Delivered') {
            timelineData.push({ status: 'Confirmed', timestamp: cTime + 60000 });
        }
        if (order.status === 'Dispatched' || order.status === 'Delivered') {
            timelineData.push({ status: 'Dispatched', timestamp: cTime + 120000 });
        }
        if (order.status === 'Delivered') {
            timelineData.push({ status: 'Delivered', timestamp: cTime + 180000 });
        }
        if (order.status === 'Cancelled') {
            timelineData.push({ status: 'Cancelled', timestamp: cTime + 60000 });
        }
    }
    
    html += `<div style="font-size:0.85rem; color:#475569; position:relative; padding-left:14px; border-left:2px solid #cbd5e1; margin-left:6px;">`;
    timelineData.forEach((event, idx) => {
        const evtDate = new Date(event.timestamp).toLocaleString('en-IN', {day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'});
        const isLast = idx === timelineData.length - 1;
        const dotColor = event.status === 'Cancelled' ? '#ef4444' : (event.status === 'Dispatched' || event.status === 'Delivered' ? '#10b981' : '#3b82f6');
        html += `<div style="margin-bottom:${isLast ? '0' : '1.25rem'}; position:relative;">
            <div style="position:absolute; left:-19.5px; top:4px; width:10px; height:10px; border-radius:50%; background:${dotColor}; border:2px solid #fff;"></div>
            <div style="font-weight:700; color:#0e254f; font-size:1rem;">${event.status}</div>
            <div style="font-size:0.85rem; margin-top:2px;">${evtDate}</div>
            ${event.note ? `<div style="font-size:0.75rem; color:#475569; margin-top:3px; background:#f1f5f9; padding:2px 6px; border-radius:4px; display:inline-block;"><i class="fa-solid fa-comment-dots" style="color:#64748b;"></i> ${event.note}</div>` : ''}
        </div>`;
    });
    html += `</div>`;

    if (order.estimatedReadyDate) {
        html += `
            <div style="margin-top:1.25rem; background:#eff6ff; border:1px solid #bfdbfe; border-radius:6px; padding:0.6rem 0.8rem; font-size:0.82rem; color:#1d4ed8;">
                <div style="font-weight:700; margin-bottom:0.25rem;"><i class="fa-solid fa-calendar-check"></i> Estimated Ready / Dispatch Date:</div>
                <div style="font-size:1rem; font-weight:700; color:#1e40af;">${order.estimatedReadyDate}</div>
                ${order.deliveryNote ? `<div style="font-size:0.8rem; color:#475569; margin-top:0.25rem;"><b>Production Remark:</b> ${order.deliveryNote}</div>` : ''}
            </div>
        `;
    }

    if (order.transportName || order.lrNo || order.vehicleNo) {
        html += `
            <div style="margin-top:0.75rem; background:#f0f9ff; border:1px solid #bae6fd; border-radius:6px; padding:0.6rem 0.8rem; font-size:0.82rem; color:#0369a1;">
                <div style="font-weight:700; margin-bottom:0.25rem;"><i class="fa-solid fa-truck-fast"></i> Logistics Details:</div>
                <div><b>Transport:</b> ${order.transportName || 'Direct'}</div>
                <div><b>LR / Bilty No:</b> ${order.lrNo || 'N/A'}</div>
                ${order.vehicleNo ? `<div><b>Vehicle No:</b> ${order.vehicleNo}</div>` : ''}
            </div>
        `;
    }
    
    const contentEl = document.getElementById('timeline-modal-content');
    if (contentEl) {
        contentEl.innerHTML = html;
        openModal('timeline-modal');
    }
}
window.viewTimeline = viewTimeline;
window.viewDealerTimeline = viewTimeline;

// ============================================================
// PDF & INVOICE ENGINE (GST PROFORMA & DISPATCH CHALLAN)
// ============================================================

function numberToWordsINR(num) {
    if (num === null || num === undefined || isNaN(num)) return "Zero Rupees Only";
    num = Math.round(Number(num));
    if (num === 0) return "Zero Rupees Only";

    const a = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
        'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    function inWords(n) {
        if (n < 20) return a[n];
        if (n < 100) return b[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + a[n % 10] : '');
        if (n < 1000) return a[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' ' + inWords(n % 100) : '');
        if (n < 100000) return inWords(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + inWords(n % 1000) : '');
        if (n < 10000000) return inWords(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + inWords(n % 100000) : '');
        return inWords(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + inWords(n % 10000000) : '');
    }

    return "Rupees " + inWords(num) + " Only";
}

function getHSNCodeForCategory(cat) {
    if (!cat) return "6910";
    const lower = cat.toLowerCase();
    if (lower.includes('sanitary') || lower.includes('closet') || lower.includes('basin')) return "6910";
    if (lower.includes('sink')) return lower.includes('quartz') ? "6802" : "7324";
    if (lower.includes('vanity') || lower.includes('cabinet')) return "3922";
    if (lower.includes('mirror')) return "7009";
    if (lower.includes('fitting') || lower.includes('coupling')) return "8481";
    if (lower.includes('cover') || lower.includes('frp')) return "3926";
    return "6910";
}

function getGradeBadgeStyleHTML(grade) {
    return (typeof getQualityGradeBadgeHtml === 'function')
        ? getQualityGradeBadgeHtml(grade || 'Standard', '11px')
        : `<span style="background:#f1f5f9; color:#475569; padding:1px 5px; border-radius:3px; font-weight:600; font-size:11px;">${grade || 'Standard'}</span>`;
}

function printGSTInvoice(orderId) {
    if (document.title.includes('Staff') || window.location.pathname.includes('staff.html')) {
        generatePDFInvoiceHTML(orderId, 'challan');
        return;
    }
    generatePDFInvoiceHTML(orderId, 'invoice');
}

function printDispatchChallan(orderId) {
    generatePDFInvoiceHTML(orderId, 'challan');
}

function printOrderInvoice(orderId) {
    if (document.title.includes('Staff') || window.location.pathname.includes('staff.html')) {
        generatePDFInvoiceHTML(orderId, 'challan');
        return;
    }
    generatePDFInvoiceHTML(orderId, 'invoice');
}

function generatePDFInvoiceHTML(orderId, docType = 'invoice') {
    const order = state.orders ? state.orders.find(o => o.id === orderId) : null;
    const m = order && state.merchants ? state.merchants.find(x => x.id === order.merchantId) : null;
    if (!order || !m) {
        alert("Order details or merchant information not found.");
        return;
    }

    const settings = state.settings || {};
    const companyName = settings.companyName || "Shree Ram Bathware";
    const companyPhone = settings.adminPhone || "919876543210";
    const companyGstin = settings.gstin || "24AAAAA0000A1Z5";
    const companyAddress = settings.address || "Morbi - Rajkot National Highway, Gujarat - 363642";
    const gstRate = settings.gstRate !== undefined ? settings.gstRate : 18;

    const printWin = window.open("", "_blank");
    if (!printWin) {
        alert("Pop-up blocker is preventing the invoice from opening. Please allow pop-ups.");
        return;
    }

    let totalQtyPcs = 0;
    let totalWeightKg = 0;
    const groupedItems = {};

    order.items.forEach(item => {
        const cat = item.category || 'Ceramic Sanitary Ware';
        if (!groupedItems[cat]) groupedItems[cat] = [];
        groupedItems[cat].push(item);
        
        totalQtyPcs += (item.qty || 0);
        const pMatch = (state.products || []).find(p => p.id === item.productId || (p.model && item.model && p.model.toLowerCase() === item.model.toLowerCase()));
        const itemWeight = (item.weight && item.weight > 0) ? item.weight : (pMatch && pMatch.weight > 0 ? pMatch.weight : ((item.model && item.model.toLowerCase().includes('one piece')) ? 38 : 15));
        item.weight = itemWeight;
        totalWeightKg += (itemWeight * (item.qty || 0));
    });

    const isInvoice = (docType === 'invoice');
    const docTitle = isInvoice ? `GST PROFORMA TAX INVOICE` : `DELIVERY & DISPATCH CHALLAN`;
    const docSubtitle = isInvoice ? `PROFORMA INVOICE / ORDER BILLING MEMO` : `WAREHOUSE LOADING SLIP & TRANSPORT MEMO`;

    let htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <title>${isInvoice ? 'Invoice' : 'Challan'} - ${order.performerNo || order.id}</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
        <style>
            * { box-sizing: border-box; font-family: 'Outfit', 'Helvetica Neue', Arial, sans-serif; }
            body { margin: 0; padding: 20px; color: #1e293b; background: #fff; font-size: 13px; line-height: 1.4; }
            
            .no-print-bar {
                background: #0e254f; color: #fff; padding: 12px 20px; border-radius: 8px; margin-bottom: 20px;
                display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 12px rgba(14,37,79,0.25);
            }
            .no-print-bar h3 { margin: 0; font-size: 15px; font-weight: 700; color: #38bdf8; display: flex; align-items: center; gap: 8px; }
            .no-print-bar .btn-group { display: flex; gap: 10px; }
            .action-btn {
                padding: 7px 14px; border-radius: 6px; border: none; font-weight: 700; font-size: 12px; cursor: pointer;
                display: inline-flex; align-items: center; gap: 6px; text-decoration: none; transition: 0.2s;
            }
            .btn-print { background: #2563eb; color: #fff; }
            .btn-print:hover { background: #1d4ed8; }
            .btn-switch { background: #0d9488; color: #fff; }
            .btn-switch:hover { background: #0f766e; }
            .btn-close { background: #64748b; color: #fff; }

            .invoice-card {
                border: 2px solid #0e254f; border-radius: 8px; padding: 20px; max-width: 900px; margin: 0 auto; background: #fff;
            }

            .company-header {
                display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0e254f;
                padding-bottom: 12px; margin-bottom: 15px;
            }
            .brand-box h1 { margin: 0; font-size: 24px; color: #0e254f; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; }
            .brand-box p { margin: 2px 0 0 0; font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
            .doc-type-badge {
                text-align: right; background: #f0f7ff; border: 1.5px solid #2563eb; padding: 8px 14px; border-radius: 6px;
            }
            .doc-type-badge h2 { margin: 0; font-size: 14px; color: #1e40af; font-weight: 800; text-transform: uppercase; }
            .doc-type-badge span { font-size: 11px; color: #475569; font-weight: 600; display: block; margin-top: 2px; }

            .info-grid {
                display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;
            }
            .info-box {
                background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 12px; font-size: 12px;
            }
            .info-box-header { font-weight: 800; color: #0e254f; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; margin-bottom: 6px; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; }
            .info-row { display: flex; justify-content: space-between; margin-bottom: 3px; }
            .info-label { color: #64748b; font-weight: 600; }
            .info-val { color: #0f172a; font-weight: 700; text-align: right; }

            .items-table {
                width: 100%; border-collapse: collapse; margin-bottom: 15px; font-size: 12px;
            }
            .items-table th {
                background: #0e254f; color: #fff; padding: 8px 10px; text-align: left; font-weight: 700; font-size: 11px; text-transform: uppercase;
            }
            .items-table td {
                padding: 8px 10px; border-bottom: 1px solid #e2e8f0; border-right: 1px solid #f1f5f9; color: #1e293b;
            }
            .items-table td:last-child { border-right: none; }
            .items-table tr.category-row { background: #e0f2fe; color: #0369a1; font-weight: 800; }
            .num-col { text-align: right; }

            .totals-section {
                display: grid; grid-template-columns: 1.2fr 1fr; gap: 15px; margin-top: 15px; border-top: 2px solid #0e254f; padding-top: 15px;
            }
            .notes-box { font-size: 11px; color: #475569; }
            .notes-box h4 { margin: 0 0 4px 0; color: #0e254f; font-size: 12px; }
            .words-highlight { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e40af; font-weight: 700; padding: 6px 10px; border-radius: 4px; margin-bottom: 8px; font-size: 11.5px; }

            .summary-table { width: 100%; border-collapse: collapse; font-size: 12px; }
            .summary-table td { padding: 4px 8px; }
            .summary-table tr.grand-total { background: #0e254f; color: #fff; font-weight: 900; font-size: 14px; }
            .summary-table tr.grand-total td { padding: 8px; color: #fff; }

            .signature-row {
                display: flex; justify-content: space-between; align-items: flex-end; margin-top: 40px; padding-top: 10px; font-size: 12px; font-weight: 700; color: #475569;
            }

            @media print {
                .no-print-bar { display: none !important; }
                body { padding: 0; background: #fff; }
                .invoice-card { border: 1px solid #000; box-shadow: none; border-radius: 0; }
                .items-table th { background: #1e293b !important; color: #fff !important; -webkit-print-color-adjust: exact; }
                .summary-table tr.grand-total { background: #1e293b !important; color: #fff !important; -webkit-print-color-adjust: exact; }
                @page { size: A4 portrait; margin: 10mm; }
            }
        </style>
    </head>
    <body>

        <!-- TOP BAR (SCREEN ONLY) -->
        <div class="no-print-bar">
            <h3>📄 ${docTitle} (${order.performerNo || order.id})</h3>
            <div class="btn-group">
                <button class="action-btn btn-print" onclick="window.print()"><i class="fa-solid fa-print"></i> 🖨️ Print / Save PDF</button>
                ${isInvoice ? 
                    `<button class="action-btn btn-switch" onclick="window.opener ? window.opener.printDispatchChallan('${order.id}') : printDispatchChallan('${order.id}');"><i class="fa-solid fa-truck"></i> 🚚 View Dispatch Challan</button>` :
                    ((document.title.includes('Staff') || window.location.pathname.includes('staff.html')) ? '' : `<button class="action-btn btn-switch" onclick="window.opener ? window.opener.printGSTInvoice('${order.id}') : printGSTInvoice('${order.id}');"><i class="fa-solid fa-file-invoice"></i> 📄 View GST Invoice</button>`)
                }
                <button class="action-btn btn-close" onclick="window.close()">❌ Close</button>
            </div>
        </div>

        <!-- PRINTABLE CARD -->
        <div class="invoice-card">

            <!-- HEADER -->
            <div class="company-header">
                <div class="brand-box">
                    <h1>${companyName}</h1>
                    <p>MANUFACTURERS &amp; DISTRIBUTORS OF SANITARY WARE &amp; BATHWARE</p>
                    <div style="font-size:11px; color:#475569; margin-top:4px;">
                        📍 ${companyAddress}<br>
                        📞 WhatsApp / Phone: +${companyPhone} | GSTIN: <strong>${companyGstin}</strong>
                    </div>
                </div>
                <div class="doc-type-badge">
                    <h2>${docTitle}</h2>
                    <span>${docSubtitle}</span>
                    <strong style="color:#0e254f; font-size:12px; margin-top:4px; display:block;">FINANCIAL YEAR: 2026-27</strong>
                </div>
            </div>

            <!-- TWO-COLUMN META -->
            <div class="info-grid">
                <!-- BUYER DETAILS -->
                <div class="info-box">
                    <div class="info-box-header">👤 BUYER DETAILS (બિલ લેનાર વેપારી)</div>
                    <div class="info-row"><span class="info-label">Party Name:</span> <span class="info-val" style="font-size:13px; color:#0e254f;">${m.name}</span></div>
                    <div class="info-row"><span class="info-label">Proprietor / Contact:</span> <span class="info-val">${m.ownerName || 'N/A'}</span></div>
                    <div class="info-row"><span class="info-label">Address &amp; City:</span> <span class="info-val">${m.address || ''}, ${m.city || ''} ${m.pincode ? '- ' + m.pincode : ''}</span></div>
                    <div class="info-row"><span class="info-label">Mobile / WhatsApp:</span> <span class="info-val">+${m.phone}</span></div>
                    <div class="info-row"><span class="info-label">Party GSTIN:</span> <span class="info-val" style="color:#2563eb;">${m.gst || 'URP (Unregistered)'}</span></div>
                </div>

                <!-- INVOICE & LOGISTICS META -->
                <div class="info-box">
                    <div class="info-box-header">📋 ORDER &amp; TRANSPORT DETAILS</div>
                    <div class="info-row"><span class="info-label">Ref / Performer No:</span> <span class="info-val" style="font-size:13px; color:#0e254f;">${order.performerNo || order.id}</span></div>
                    <div class="info-row"><span class="info-label">Order Date:</span> <span class="info-val">${order.date}</span></div>
                    <div class="info-row"><span class="info-label">Payment Terms:</span> <span class="info-val">${m.creditDays || 30} Days Credit</span></div>
                    <div class="info-row"><span class="info-label">Transport Name:</span> <span class="info-val" style="color:#0d9488;">${order.transportName || 'Direct Transport'}</span></div>
                    <div class="info-row"><span class="info-label">Bilty / LR No:</span> <span class="info-val">${order.lrNo || 'Pending'} ${order.vehicleNo ? `(Veh: ${order.vehicleNo})` : ''}</span></div>
                </div>
            </div>

            <!-- ITEM TABLE -->
            <table class="items-table">
                <thead>
                    ${isInvoice ? `
                        <tr>
                            <th style="width:35px;">#</th>
                            <th>Model / Product Name</th>
                            <th style="width:90px;">Grade</th>
                            <th>Material / Finish</th>
                            <th style="width:65px;">HSN</th>
                            <th class="num" style="width:85px;">Qty</th>
                            <th class="num" style="width:75px;">Rate (₹)</th>
                            <th class="num" style="width:85px;">Taxable Amt</th>
                        </tr>
                    ` : `
                        <tr>
                            <th style="width:35px;">#</th>
                            <th>Model / Product Name</th>
                            <th style="width:95px;">Grade</th>
                            <th>Material Spec</th>
                            <th>Color</th>
                            <th class="num" style="width:75px;">Weight (pc)</th>
                            <th class="num" style="width:100px;">Dispatch Qty</th>
                            <th class="num" style="width:100px;">Total Weight</th>
                        </tr>
                    `}
                </thead>
                <tbody>
                    ${(() => {
                        let html = '';
                        let index = 1;
                        (typeof getOrderedCategories === 'function' ? getOrderedCategories(groupedItems) : Object.keys(groupedItems)).forEach(cat => {
                            let catQty = 0, catWeight = 0, catTaxable = 0;
                            const hsnCode = getHSNCodeForCategory(cat);
                            
                            const rows = groupedItems[cat].map(item => {
                                catQty += item.qty;
                                const itemWeight = item.weight || 15;
                                const totalItemWeight = itemWeight * item.qty;
                                catWeight += totalItemWeight;

                                const gradeBadge = getGradeBadgeStyleHTML(item.grade);
                                const materialText = item.material || (item.finishType ? item.finishType : 'Standard Specification');
                                const qtyDisp = item.unit === 'box' ? `<b>${item.orderQty} Box</b><br><small style="color:#64748b;">(${item.qty} pcs)</small>` : `<b>${item.qty} pcs</b>`;

                                if (isInvoice) {
                                    const bRate = item.billRate || 0;
                                    const taxable = item.qty * bRate;
                                    catTaxable += taxable;
                                    return `
                                        <tr>
                                            <td>${index++}</td>
                                            <td><strong style="color:#0e254f;">${item.model}</strong></td>
                                            <td>${gradeBadge}</td>
                                            <td style="font-size:11px; color:#475569;">${materialText}</td>
                                            <td style="font-size:11px; color:#64748b;">${hsnCode}</td>
                                            <td class="num">${qtyDisp}</td>
                                            <td class="num">₹${bRate.toLocaleString('en-IN')}</td>
                                            <td class="num"><strong>₹${taxable.toLocaleString('en-IN')}</strong></td>
                                        </tr>
                                    `;
                                } else {
                                    return `
                                        <tr>
                                            <td>${index++}</td>
                                            <td><strong style="color:#0e254f;">${item.model}</strong></td>
                                            <td>${gradeBadge}</td>
                                            <td style="font-size:11px; color:#475569;">${materialText}</td>
                                            <td>${item.colour || 'White'}</td>
                                            <td class="num">${itemWeight} kg</td>
                                            <td class="num">${qtyDisp}</td>
                                            <td class="num"><strong>${totalItemWeight.toFixed(1)} kg</strong></td>
                                        </tr>
                                    `;
                                }
                            }).join("");

                            if (isInvoice) {
                                html += `
                                    <tr class="category-row">
                                        <td colspan="5"><strong>📁 ${cat}</strong> (HSN: ${hsnCode})</td>
                                        <td class="num"><strong>${catQty} pcs</strong></td>
                                        <td></td>
                                        <td class="num"><strong>₹${catTaxable.toLocaleString('en-IN')}</strong></td>
                                    </tr>
                                    ${rows}
                                `;
                            } else {
                                html += `
                                    <tr class="category-row">
                                        <td colspan="6"><strong>📁 ${cat}</strong></td>
                                        <td class="num"><strong>${catQty} pcs</strong></td>
                                        <td class="num"><strong>${catWeight.toFixed(1)} kg</strong></td>
                                    </tr>
                                    ${rows}
                                `;
                            }
                        });
                        return html;
                    })()}
                </tbody>
            </table>

            <!-- FOOTER TOTALS -->
            ${isInvoice ? `
                <div class="totals-section">
                    <div class="notes-box">
                        <div class="words-highlight">
                            💬 <strong>Amount in Words:</strong> ${numberToWordsINR(order.totalBill + (order.totalCash || 0))}
                        </div>
                        <h4>🏦 Bank Payment Details:</h4>
                        <div style="background:#f8fafc; border:1px solid #e2e8f0; padding:6px 10px; border-radius:4px; margin-bottom:8px;">
                            Account Name: <strong>${companyName}</strong><br>
                            Bank: <strong>HDFC Bank Ltd.</strong> | A/C No: <strong>50200088991122</strong> | IFSC: <strong>HDFC0001234</strong>
                        </div>
                        <h4>📜 Terms &amp; Conditions:</h4>
                        <ol style="margin:0; padding-left:16px; font-size:10.5px; color:#64748b;">
                            <li>Goods once sold will not be taken back or exchanged.</li>
                            <li>Interest @ 18% per annum will be charged if payment is delayed beyond credit period.</li>
                            <li>All disputes are subject to Morbi / Rajkot Jurisdiction.</li>
                        </ol>
                    </div>

                    <div>
                        <table class="summary-table">
                            <tr><td>Bill Basic (Taxable Value):</td><td class="num">₹${(order.billBasic || 0).toLocaleString('en-IN')}</td></tr>
                            <tr><td>CGST (9%):</td><td class="num">₹${((order.gst || 0) / 2).toLocaleString('en-IN')}</td></tr>
                            <tr><td>SGST (9%):</td><td class="num">₹${((order.gst || 0) / 2).toLocaleString('en-IN')}</td></tr>
                            <tr style="border-top:1px solid #cbd5e1; font-weight:700;"><td>Subtotal Bill Amount:</td><td class="num">₹${(order.totalBill || 0).toLocaleString('en-IN')}</td></tr>
                            ${(order.freight && order.freight > 0) ? `<tr><td>Freight / Cartage Charges:</td><td class="num">₹${order.freight.toLocaleString('en-IN')}</td></tr>` : ''}
                            ${(order.totalCash && order.totalCash > 0) ? `<tr><td>Additional Cash Amount:</td><td class="num">₹${order.totalCash.toLocaleString('en-IN')}</td></tr>` : ''}
                            <tr class="grand-total">
                                <td>GRAND TOTAL PAYMENT:</td>
                                <td class="num">₹${((order.totalBill || 0) + (order.totalCash || 0)).toLocaleString('en-IN')}</td>
                            </tr>
                        </table>
                    </div>
                </div>
            ` : `
                <div class="totals-section">
                    <div class="notes-box">
                        <div class="words-highlight">
                            🚚 <strong>Net Loading Weight:</strong> ${totalWeightKg.toFixed(2)} kg (${(totalWeightKg / 1000).toFixed(3)} Tonnes)
                        </div>
                        <h4>📝 Dispatch Notes:</h4>
                        <p style="margin:4px 0; font-size:11px;">${order.remark ? `<strong>Remark:</strong> ${order.remark}` : 'All items verified and inspected before dispatch from warehouse.'}</p>
                    </div>

                    <div>
                        <table class="summary-table">
                            <tr><td>Total Items Count:</td><td class="num"><strong>${totalQtyPcs} pcs</strong></td></tr>
                            <tr><td>Net Truck Load Weight:</td><td class="num"><strong>${totalWeightKg.toFixed(2)} kg</strong></td></tr>
                            <tr class="grand-total">
                                <td>TOTAL LOADING WEIGHT:</td>
                                <td class="num">${(totalWeightKg / 1000).toFixed(3)} Tonnes</td>
                            </tr>
                        </table>
                    </div>
                </div>
            `}

            <!-- SIGNATURES -->
            <div class="signature-row">
                <div>
                    <div>Receiver / Driver Signature</div>
                    <div style="margin-top:25px; border-top:1px dashed #94a3b8; width:180px;"></div>
                </div>
                <div style="text-align:right;">
                    <div>For <strong>${companyName}</strong></div>
                    <div style="margin-top:25px; border-top:1px dashed #94a3b8; width:200px; margin-left:auto;"></div>
                    <div style="font-size:10px; color:#94a3b8; margin-top:2px;">(Authorized Signatory)</div>
                </div>
            </div>

        </div>

    </body>
    </html>
    `;

    printWin.document.write(htmlContent);
    printWin.document.close();
}

window.numberToWordsINR = numberToWordsINR;
window.printGSTInvoice = printGSTInvoice;
window.printDispatchChallan = printDispatchChallan;
window.printOrderInvoice = printOrderInvoice;




// ==========================================
// INTERACTIVE IMAGE CROPPER & ZOOM ADJUSTER
// ==========================================
const _cropperState = {
    img: null,
    scale: 1.0,
    baseScale: 1.0,
    minScale: 0.5,
    maxScale: 3.5,
    posX: 0,
    posY: 0,
    rotation: 0,
    isDragging: false,
    startX: 0,
    startY: 0,
    startPosX: 0,
    startPosY: 0,
    queue: [],
    queueIndex: 0,
    onComplete: null,
    results: [],
    prevModalId: null
};

function cropperInitEvents() {
    const vp = document.getElementById("cropper-viewport-container");
    if (!vp || vp._hasEvents) return;
    vp._hasEvents = true;

    // Mouse drag
    vp.addEventListener("mousedown", (e) => {
        e.preventDefault();
        _cropperState.isDragging = true;
        _cropperState.startX = e.clientX;
        _cropperState.startY = e.clientY;
        _cropperState.startPosX = _cropperState.posX;
        _cropperState.startPosY = _cropperState.posY;
        vp.style.cursor = "grabbing";
    });

    window.addEventListener("mousemove", (e) => {
        if (!_cropperState.isDragging) return;
        const rect = vp.getBoundingClientRect();
        const ratio = 600 / (rect.width || 320);
        _cropperState.posX = _cropperState.startPosX + (e.clientX - _cropperState.startX) * ratio;
        _cropperState.posY = _cropperState.startPosY + (e.clientY - _cropperState.startY) * ratio;
        cropperRedraw();
    });

    window.addEventListener("mouseup", () => {
        if (_cropperState.isDragging) {
            _cropperState.isDragging = false;
            vp.style.cursor = "grab";
        }
    });

    // Mouse wheel zoom
    vp.addEventListener("wheel", (e) => {
        e.preventDefault();
        const step = e.deltaY < 0 ? 0.08 : -0.08;
        cropperZoomStep(step);
    }, { passive: false });

    // Touch events for mobile
    let initialTouchDist = 0;
    let initialTouchScale = 1.0;

    vp.addEventListener("touchstart", (e) => {
        if (e.touches.length === 1) {
            _cropperState.isDragging = true;
            _cropperState.startX = e.touches[0].clientX;
            _cropperState.startY = e.touches[0].clientY;
            _cropperState.startPosX = _cropperState.posX;
            _cropperState.startPosY = _cropperState.posY;
        } else if (e.touches.length === 2) {
            _cropperState.isDragging = false;
            initialTouchDist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            initialTouchScale = _cropperState.scale;
        }
    }, { passive: false });

    vp.addEventListener("touchmove", (e) => {
        e.preventDefault();
        if (e.touches.length === 1 && _cropperState.isDragging) {
            const rect = vp.getBoundingClientRect();
            const ratio = 600 / (rect.width || 320);
            _cropperState.posX = _cropperState.startPosX + (e.touches[0].clientX - _cropperState.startX) * ratio;
            _cropperState.posY = _cropperState.startPosY + (e.touches[0].clientY - _cropperState.startY) * ratio;
            cropperRedraw();
        } else if (e.touches.length === 2 && initialTouchDist > 0) {
            const newDist = Math.hypot(
                e.touches[0].clientX - e.touches[1].clientX,
                e.touches[0].clientY - e.touches[1].clientY
            );
            const newScale = Math.min(Math.max(initialTouchScale * (newDist / initialTouchDist), 0.5), 3.5);
            _cropperState.scale = newScale;
            const slider = document.getElementById("cropper-zoom-slider");
            if (slider) slider.value = newScale.toFixed(2);
            const lbl = document.getElementById("cropper-zoom-label");
            if (lbl) lbl.textContent = Math.round(newScale * 100) + "%";
            cropperRedraw();
        }
    }, { passive: false });

    vp.addEventListener("touchend", () => {
        _cropperState.isDragging = false;
        initialTouchDist = 0;
    });
}

function openImageCropper(items, onComplete, options) {
    const list = Array.isArray(items) ? items : [items];
    if (list.length === 0) return;

    _cropperState.queue = list;
    _cropperState.queueIndex = 0;
    _cropperState.results = [];
    _cropperState.onComplete = onComplete;
    _cropperState.options = options || {};

    const active = document.querySelector('.modal-overlay.active');
    _cropperState.prevModalId = active ? active.id : null;

    cropperInitEvents();
    cropperLoadCurrent();
}
window.openImageCropper = openImageCropper;

function cropperLoadCurrent() {
    const item = _cropperState.queue[_cropperState.queueIndex];
    if (!item) return;

    const total = _cropperState.queue.length;
    const currentNum = _cropperState.queueIndex + 1;

    const titleEl = document.getElementById("cropper-modal-title");
    if (titleEl) {
        if (total > 1) {
            titleEl.innerHTML = `<i class="fa-solid fa-crop-simple" style="color:#2563eb;"></i> Adjust Photo (${currentNum} of ${total})`;
        } else {
            titleEl.innerHTML = `<i class="fa-solid fa-crop-simple" style="color:#2563eb;"></i> Adjust &amp; Crop Photo`;
        }
    }

    const applyBtnText = document.getElementById("cropper-apply-text");
    if (applyBtnText) {
        applyBtnText.textContent = (currentNum < total) ? "Apply & Next" : "Save & Apply";
    }

    const skipBtn = document.getElementById("cropper-skip-btn");
    if (skipBtn) {
        skipBtn.style.display = (total > 1) ? "inline-block" : "none";
    }

    const img = new Image();
    img.onload = () => {
        _cropperState.img = img;
        const iw = img.naturalWidth || img.width;
        const ih = img.naturalHeight || img.height;
        _cropperState.rotation = 0;
        _cropperState.posX = 0;
        _cropperState.posY = 0;
        _cropperState.scale = 1.0;
        _cropperState.baseScale = Math.min(600 / iw, 600 / ih);

        const slider = document.getElementById("cropper-zoom-slider");
        if (slider) slider.value = "1.0";
        const lbl = document.getElementById("cropper-zoom-label");
        if (lbl) lbl.textContent = "100%";

        openModal("image-cropper-modal");
        const m = document.getElementById("image-cropper-modal");
        if (m) m.style.zIndex = "3500";

        cropperRedraw();
    };
    img.src = item;
}

function cropperRedraw() {
    const canvas = document.getElementById("cropper-canvas");
    if (!canvas || !_cropperState.img) return;
    const ctx = canvas.getContext("2d");
    const cw = canvas.width;
    const ch = canvas.height;

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, cw, ch);

    const iw = _cropperState.img.naturalWidth || _cropperState.img.width;
    const ih = _cropperState.img.naturalHeight || _cropperState.img.height;
    const totalScale = _cropperState.baseScale * _cropperState.scale;

    ctx.save();
    ctx.translate(cw / 2 + _cropperState.posX, ch / 2 + _cropperState.posY);
    ctx.rotate((_cropperState.rotation * Math.PI) / 180);
    ctx.scale(totalScale, totalScale);
    ctx.drawImage(_cropperState.img, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();
}
window.cropperRedraw = cropperRedraw;

function cropperZoomStep(delta) {
    let next = _cropperState.scale + delta;
    next = Math.min(Math.max(next, 0.5), 3.5);
    _cropperState.scale = next;
    const slider = document.getElementById("cropper-zoom-slider");
    if (slider) slider.value = next.toFixed(2);
    const lbl = document.getElementById("cropper-zoom-label");
    if (lbl) lbl.textContent = Math.round(next * 100) + "%";
    cropperRedraw();
}
window.cropperZoomStep = cropperZoomStep;

function cropperOnZoomSlider(val) {
    const next = Math.min(Math.max(parseFloat(val) || 1, 0.5), 3.5);
    _cropperState.scale = next;
    const lbl = document.getElementById("cropper-zoom-label");
    if (lbl) lbl.textContent = Math.round(next * 100) + "%";
    cropperRedraw();
}
window.cropperOnZoomSlider = cropperOnZoomSlider;

function cropperRotate90() {
    _cropperState.rotation = (_cropperState.rotation + 90) % 360;
    if (_cropperState.img) {
        const iw = _cropperState.img.naturalWidth || _cropperState.img.width;
        const ih = _cropperState.img.naturalHeight || _cropperState.img.height;
        const is90or270 = (_cropperState.rotation % 180 !== 0);
        const effW = is90or270 ? ih : iw;
        const effH = is90or270 ? iw : ih;
        _cropperState.baseScale = Math.min(600 / effW, 600 / effH);
    }
    cropperRedraw();
}
window.cropperRotate90 = cropperRotate90;

function cropperResetTransform() {
    _cropperState.scale = 1.0;
    _cropperState.posX = 0;
    _cropperState.posY = 0;
    _cropperState.rotation = 0;
    if (_cropperState.img) {
        const iw = _cropperState.img.naturalWidth || _cropperState.img.width;
        const ih = _cropperState.img.naturalHeight || _cropperState.img.height;
        _cropperState.baseScale = Math.min(600 / iw, 600 / ih);
    }
    const slider = document.getElementById("cropper-zoom-slider");
    if (slider) slider.value = "1.0";
    const lbl = document.getElementById("cropper-zoom-label");
    if (lbl) lbl.textContent = "100%";
    cropperRedraw();
}
window.cropperResetTransform = cropperResetTransform;

function cropperGetCroppedDataUrl() {
    if (!_cropperState.img) return null;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = 900;
    outCanvas.height = 900;
    const ctx = outCanvas.getContext("2d");

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 900, 900);

    const iw = _cropperState.img.naturalWidth || _cropperState.img.width;
    const ih = _cropperState.img.naturalHeight || _cropperState.img.height;
    const ratio = 900 / 600;
    const totalScale = _cropperState.baseScale * _cropperState.scale * ratio;

    ctx.save();
    ctx.translate(450 + _cropperState.posX * ratio, 450 + _cropperState.posY * ratio);
    ctx.rotate((_cropperState.rotation * Math.PI) / 180);
    ctx.scale(totalScale, totalScale);
    ctx.drawImage(_cropperState.img, -iw / 2, -ih / 2, iw, ih);
    ctx.restore();

    return outCanvas.toDataURL("image/jpeg", 0.82);
}

function confirmImageCrop() {
    const cropped = cropperGetCroppedDataUrl();
    if (cropped) {
        _cropperState.results.push(cropped);
    }
    if (_cropperState.queueIndex + 1 < _cropperState.queue.length) {
        _cropperState.queueIndex++;
        cropperLoadCurrent();
    } else {
        finishCropperSession();
    }
}
window.confirmImageCrop = confirmImageCrop;

function skipImageCrop() {
    const orig = _cropperState.queue[_cropperState.queueIndex];
    if (orig) {
        _cropperState.results.push(orig);
    }
    if (_cropperState.queueIndex + 1 < _cropperState.queue.length) {
        _cropperState.queueIndex++;
        cropperLoadCurrent();
    } else {
        finishCropperSession();
    }
}
window.skipImageCrop = skipImageCrop;

function finishCropperSession() {
    closeModal("image-cropper-modal");
    const prev = _cropperState.prevModalId;
    if (prev && prev !== "image-cropper-modal") {
        setTimeout(() => {
            openModal(prev);
        }, 50);
    }
    if (typeof _cropperState.onComplete === 'function') {
        _cropperState.onComplete(_cropperState.results);
    }
    _cropperState.queue = [];
    _cropperState.results = [];
}

function cancelImageCrop() {
    closeModal("image-cropper-modal");
    const prev = _cropperState.prevModalId;
    if (prev && prev !== "image-cropper-modal") {
        setTimeout(() => {
            openModal(prev);
        }, 50);
    }
    _cropperState.queue = [];
    _cropperState.results = [];
}
window.cancelImageCrop = cancelImageCrop;

// ==========================================================================
// MULTI-CATEGORY SPECIFICATIONS & CAD BLUEPRINT ENGINE
// ==========================================================================
function escapeHtml(str) {
    if (str === undefined || str === null) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}
window.escapeHtml = escapeHtml;

const SPECS_TEMPLATES = {
    toilet: {
        id: 'toilet',
        label: 'Toilets & Sanitary Ware',
        fields: [
            { key: 'dimensionsMm', label: 'Dimensions (Millimeters)', placeholder: 'e.g. 695 x 385 x 690 mm', default: '695 x 385 x 690 mm' },
            { key: 'dimensionsInches', label: 'Dimensions (Inches)', placeholder: 'e.g. 27.4" x 15.2" x 27.2"', default: '27.4" x 15.2" x 27.2"' },
            { key: 'flushingSystem', label: 'Flushing System', placeholder: 'e.g. 4D Tornado Whirlpool / 100% Rimless', default: '4D Tornado Whirlpool / 100% Rimless Siphonic' },
            { key: 'installation', label: 'Installation / Mounting', placeholder: 'e.g. Floor Mounted (S-Trap 300mm / 12")', default: 'Floor Mounted (S-Trap 300mm / 12")' },
            { key: 'seatCover', label: 'Seat Cover Specification', placeholder: 'e.g. Slim Duroplast (UF) Soft-Close Seat with Quick Release', default: 'Slim Duroplast (UF) Soft-Close Seat with Quick Release' },
            { key: 'ceramicVitrification', label: 'Ceramic Vitrification', placeholder: 'e.g. Triple-Glazed 1280°C High Density Vitreous China', default: 'Triple-Glazed 1280°C High Density Vitreous China' },
            { key: 'colorFinish', label: 'Color & Finish', placeholder: 'e.g. Glacier Pure White (UltraClean Gloss)', default: 'Glacier Pure White (UltraClean Gloss)' },
            { key: 'warranty', label: 'Warranty Coverage', placeholder: 'e.g. 10 Years Ceramic Glaze Warranty', default: '10 Years Ceramic Glaze Warranty' }
        ],
        defaultFeatures: [
            "360° Tornado Whirlpool Hydro-Cleansing",
            "100% Rimless Flushing Hygiene",
            "UltraClean Nano Anti-Bacterial Glaze",
            "Dual Flush 3/6 L (Eco-Efficiency)",
            "UF Soft-Close Heavy Slim Seat",
            "10-Year Ceramic Glaze Warranty"
        ]
    },
    basin: {
        id: 'basin',
        label: 'Wash Basins & Table Tops',
        fields: [
            { key: 'dimensionsMm', label: 'Dimensions (Millimeters)', placeholder: 'e.g. 480 x 370 x 135 mm', default: '480 x 370 x 135 mm' },
            { key: 'dimensionsInches', label: 'Dimensions (Inches)', placeholder: 'e.g. 18.9" x 14.6" x 5.3"', default: '18.9" x 14.6" x 5.3"' },
            { key: 'mountingType', label: 'Mounting / Vessel Type', placeholder: 'e.g. Countertop / Table Top Vessel Mount', default: 'Countertop / Table Top Vessel Mount' },
            { key: 'overflowType', label: 'Overflow & Waste Specification', placeholder: 'e.g. Integrated Overflow Channel / Standard 32mm Waste', default: 'Integrated Overflow Channel / Standard 32mm Waste' },
            { key: 'ceramicVitrification', label: 'Ceramic Vitrification', placeholder: 'e.g. 1280°C Vitrified Architectural Ceramic', default: '1280°C Vitrified Architectural Ceramic' },
            { key: 'colorFinish', label: 'Color & Finish', placeholder: 'e.g. Pure White (UltraClean Gloss)', default: 'Pure White (UltraClean Gloss)' },
            { key: 'warranty', label: 'Warranty Coverage', placeholder: 'e.g. 10 Years Ceramic Glaze Warranty', default: '10 Years Ceramic Glaze Warranty' }
        ],
        defaultFeatures: [
            "Vitrified High-Density Fine Ceramic",
            "Stain & Acid Resistant Ultra-Smooth Glaze",
            "Precision Thin-Edge Architectural Crafting",
            "Zero Water Absorption Rate (<0.2%)",
            "Easy Clean Anti-Limescale Nano-Coat",
            "10-Year Ceramic Glaze Warranty"
        ]
    },
    sink: {
        id: 'sink',
        label: 'Kitchen Sinks (Steel & Quartz)',
        fields: [
            { key: 'dimensionsMm', label: 'Dimensions (Millimeters)', placeholder: 'e.g. 610 x 457 x 230 mm (24" x 18" x 9")', default: '610 x 457 x 230 mm (24" x 18" x 9")' },
            { key: 'dimensionsInches', label: 'Dimensions (Inches)', placeholder: 'e.g. 24.0" x 18.0" x 9.0"', default: '24.0" x 18.0" x 9.0"' },
            { key: 'materialGrade', label: 'Material & Grade', placeholder: 'e.g. AISI-304 Food-Grade Stainless Steel / 80% Quartz Granite', default: 'AISI-304 Food-Grade Heavy Stainless Steel' },
            { key: 'bowlType', label: 'Bowl Configuration', placeholder: 'e.g. Single Deep Bowl with R10 Easy-Clean Radius Corners', default: 'Single Deep Bowl with R10 Easy-Clean Radius Corners' },
            { key: 'thickness', label: 'Sheet Thickness / Gauge', placeholder: 'e.g. 1.2 mm (18 Gauge) Heavy-Duty Sheet', default: '1.2 mm (18 Gauge) Heavy-Duty Sheet' },
            { key: 'soundDeadening', label: 'Sound Dampening & Coating', placeholder: 'e.g. Full Under-Body Anti-Condensation Coating & 3mm Acoustic Pads', default: 'Full Under-Body Anti-Condensation Coating & 3mm Acoustic Pads' },
            { key: 'colorFinish', label: 'Color & Finish', placeholder: 'e.g. Brushed Satin Hydrophobic Finish / Metallic Black', default: 'Brushed Satin Hydrophobic Finish' },
            { key: 'warranty', label: 'Warranty Coverage', placeholder: 'e.g. 5 Years Rabbit Engineered Warranty', default: '5 Years Rabbit Engineered Warranty' }
        ],
        defaultFeatures: [
            "AISI-304 Heavy Duty Food-Grade Steel",
            "1.2mm Sheet Thickness Heavy-Duty Build",
            "Acoustic Sound-Deadening Rubber Dampener Pads",
            "Anti-Condensation Protective Under-Body Shield",
            "R10 Radius Easy-Clean Curved Corners",
            "5-Year Manufacturer Warranty Coverage"
        ]
    },
    faucet: {
        id: 'faucet',
        label: 'Bath Fittings & Faucets',
        fields: [
            { key: 'dimensionsMm', label: 'Dimensions / Spout Reach', placeholder: 'e.g. Height 180mm x Spout Reach 140mm', default: 'Height 180mm x Spout Reach 140mm' },
            { key: 'bodyMaterial', label: 'Body Material', placeholder: 'e.g. High-Grade Virgin Brass Ingot', default: 'High-Grade Virgin Brass Ingot' },
            { key: 'cartridge', label: 'Cartridge Specification', placeholder: 'e.g. 35mm Ceramic Disc Cartridge (500k Cycles Tested)', default: '35mm Ceramic Disc Cartridge (500k Cycles Tested)' },
            { key: 'flowType', label: 'Flow & Aerator Type', placeholder: 'e.g. Neoperl Honeycomb Splash-Free Aerator Flow', default: 'Neoperl Honeycomb Splash-Free Aerator Flow' },
            { key: 'colorFinish', label: 'Surface Finish', placeholder: 'e.g. Multi-Layer Mirror Chrome Finish', default: 'Multi-Layer Mirror Chrome Finish' },
            { key: 'warranty', label: 'Warranty Coverage', placeholder: 'e.g. 7 Years Comprehensive Warranty', default: '7 Years Comprehensive Warranty' }
        ],
        defaultFeatures: [
            "Forged Virgin Brass Core Construction",
            "Smooth 1/4-Turn High-Life Ceramic Disc Valve",
            "Splash-Free Water-Saving Aerated Flow",
            "Corrosion-Resistant Salt-Spray Tested Coating",
            "Standard 1/2-Inch BSP Connection",
            "7-Year Manufacturer Warranty"
        ]
    },
    general: {
        id: 'general',
        label: 'General & Other Products',
        fields: [
            { key: 'dimensionsMm', label: 'Dimensions (Millimeters)', placeholder: 'e.g. 600 x 400 mm', default: '600 x 400 mm' },
            { key: 'dimensionsInches', label: 'Dimensions (Inches)', placeholder: 'e.g. 23.6" x 15.7"', default: '23.6" x 15.7"' },
            { key: 'materialGrade', label: 'Material & Construction', placeholder: 'e.g. Premium High-Density Material', default: 'Premium High-Density Material' },
            { key: 'installation', label: 'Installation / Usage', placeholder: 'e.g. Standard Surface Mount', default: 'Standard Surface Mount' },
            { key: 'colorFinish', label: 'Color & Finish', placeholder: 'e.g. Standard Finish', default: 'Standard Finish' },
            { key: 'warranty', label: 'Warranty Coverage', placeholder: 'e.g. 1 Year Warranty', default: '1 Year Warranty' }
        ],
        defaultFeatures: [
            "High Quality Construction Material",
            "Precision Engineered Architecture",
            "Stain & Wear Resistant Protective Coating",
            "Manufacturer Warranty Included"
        ]
    }
};
window.SPECS_TEMPLATES = SPECS_TEMPLATES;

function getEffectiveSpecTemplate(templateId) {
    const id = templateId || 'general';
    const base = SPECS_TEMPLATES[id] || SPECS_TEMPLATES.general;
    const savedMap = (typeof state !== 'undefined' && state && state.specTemplates && typeof state.specTemplates === 'object') ? state.specTemplates : {};
    const saved = savedMap[id];
    if (saved && typeof saved === 'object') {
        const mergedFields = Array.isArray(saved.fields) ? saved.fields.filter(f => f && (f.key || f.label)).map(f => ({
            kind: f.kind || (f.key ? 'std' : 'custom'),
            key: f.key || '',
            label: String(f.label || f.key || '').trim(),
            placeholder: f.placeholder || '',
            default: f.default !== undefined ? String(f.default) : ''
        })) : (base.fields || []).map(f => ({ ...f, kind: 'std' }));
        return {
            id: id,
            label: saved.label || base.label || id,
            isCustomized: true,
            fields: mergedFields,
            defaultFeatures: Array.isArray(saved.defaultFeatures) ? [...saved.defaultFeatures] : [...(base.defaultFeatures || [])]
        };
    }
    return {
        id: base.id || id,
        label: base.label || id,
        isCustomized: false,
        fields: (base.fields || []).map(f => ({ ...f, kind: 'std' })),
        defaultFeatures: [...(base.defaultFeatures || [])]
    };
}
window.getEffectiveSpecTemplate = getEffectiveSpecTemplate;

function getAllSpecTemplatesMap() {
    const map = {};
    Object.keys(SPECS_TEMPLATES).forEach(k => {
        map[k] = getEffectiveSpecTemplate(k);
    });
    const savedMap = (typeof state !== 'undefined' && state && state.specTemplates && typeof state.specTemplates === 'object') ? state.specTemplates : {};
    Object.keys(savedMap).forEach(k => {
        if (!map[k]) map[k] = getEffectiveSpecTemplate(k);
    });
    return map;
}
window.getAllSpecTemplatesMap = getAllSpecTemplatesMap;

function detectSpecsTemplate(category, subcategory, model) {
    const text = `${category || ''} ${subcategory || ''} ${model || ''}`.toLowerCase();
    if (text.includes('sink') || text.includes('kitchen')) return 'sink';
    if (text.includes('basin') || text.includes('table top') || text.includes('tabletop') || text.includes('vanity') || text.includes('art')) return 'basin';
    if (text.includes('faucet') || text.includes('tap') || text.includes('fitting') || text.includes('shower') || text.includes('valve') || text.includes('cock') || text.includes('cp')) return 'faucet';
    if (text.includes('closet') || text.includes('one piece') || text.includes('wall hung') || text.includes('toilet') || text.includes('pan') || text.includes('sanitary') || text.includes('urinal')) return 'toilet';
    return 'general';
}
window.detectSpecsTemplate = detectSpecsTemplate;

function getProductSpecs(p) {
    if (!p) return null;
    const sub = (p.subcategory || p.subCategory || '').toLowerCase();
    const model = (p.model || '').toLowerCase();

    // Existing user-saved specs
    const userSpecs = p.specs || {};
    const isConfigured = userSpecs.isCustomConfigured === true;
    const templateId = userSpecs.template || detectSpecsTemplate(p.category, p.subcategory || p.subCategory, p.model);
    const tmpl = getEffectiveSpecTemplate(templateId);

    const parsedFeatures = Array.isArray(userSpecs.keyFeatures)
        ? userSpecs.keyFeatures
        : (typeof userSpecs.keyFeatures === 'string' && userSpecs.keyFeatures.trim()
            ? userSpecs.keyFeatures.split(/[\n,]+/).map(s => s.trim()).filter(Boolean)
            : []);

    // When isCustomConfigured is true, strictly keep empty fields empty (NEVER inject fake fallback defaults!)
    const specs = {
        template: templateId,
        isCustomConfigured: isConfigured,
        orderedFields: Array.isArray(userSpecs.orderedFields) ? userSpecs.orderedFields : null,
        dimensionsMm: isConfigured
            ? (userSpecs.dimensionsMm !== undefined && userSpecs.dimensionsMm !== null ? String(userSpecs.dimensionsMm) : '')
            : (userSpecs.dimensionsMm || tmpl.fields.find(f => f.key === 'dimensionsMm')?.default || "695 x 385 x 690 mm"),
        dimensionsInches: isConfigured
            ? (userSpecs.dimensionsInches !== undefined && userSpecs.dimensionsInches !== null ? String(userSpecs.dimensionsInches) : '')
            : (userSpecs.dimensionsInches || tmpl.fields.find(f => f.key === 'dimensionsInches')?.default || '27.4" x 15.2" x 27.2"'),
        colorFinish: isConfigured
            ? (userSpecs.colorFinish !== undefined && userSpecs.colorFinish !== null ? String(userSpecs.colorFinish) : '')
            : (userSpecs.colorFinish || (p.colour ? `${p.colour} (UltraClean Gloss)` : (tmpl.fields.find(f => f.key === 'colorFinish')?.default || 'Pure White'))),
        warranty: isConfigured
            ? (userSpecs.warranty !== undefined && userSpecs.warranty !== null ? String(userSpecs.warranty) : '')
            : (userSpecs.warranty || tmpl.fields.find(f => f.key === 'warranty')?.default || '10 Years Warranty'),
        mrp: (userSpecs.mrp !== undefined && userSpecs.mrp !== null && userSpecs.mrp !== '')
            ? Number(userSpecs.mrp)
            : (isConfigured ? null : (p.price ? Math.round(p.price * 1.55) : 10400)),
        cadBlueprintUrl: userSpecs.cadBlueprintUrl || null,
        keyFeatures: isConfigured
            ? parsedFeatures
            : (parsedFeatures.length > 0 ? parsedFeatures : (tmpl.defaultFeatures || [])),
        customSpecs: Array.isArray(userSpecs.customSpecs) ? userSpecs.customSpecs : []
    };

    Object.keys(userSpecs).forEach(k => {
        if (specs[k] === undefined) {
            specs[k] = userSpecs[k];
        }
    });

    // Category-specific fields copied from userSpecs (or template default ONLY for unconfigured legacy products)
    (tmpl.fields || []).forEach(f => {
        if (f.key && specs[f.key] === undefined) {
            specs[f.key] = userSpecs[f.key] !== undefined ? userSpecs[f.key] : (isConfigured ? '' : (f.default || ''));
        }
    });

    // Legacy toilet specifics fallback (strictly skipped for user-configured products!)
    if (!isConfigured && templateId === 'toilet') {
        if (!specs.flushingSystem) specs.flushingSystem = userSpecs.flushingSystem || "4D Tornado Whirlpool / 100% Rimless Siphonic";
        if (!specs.installation) {
            if (sub.includes('p-trap') || model.includes('p-trap') || model.includes('p trap')) {
                specs.installation = "Floor Mounted (P-Trap 180mm)";
            } else if (model.includes('s-9') || model.includes('s9') || model.includes('225')) {
                specs.installation = "Floor Mounted (S-Trap 225mm / 9\")";
            } else if (model.includes('s-4') || model.includes('s4') || model.includes('100')) {
                specs.installation = "Floor Mounted (S-Trap 100mm / 4\")";
            } else {
                specs.installation = "Floor Mounted (S-Trap 300mm / 12\")";
            }
        }
        if (!specs.seatCover) specs.seatCover = userSpecs.seatCover || "Slim Duroplast (UF) Soft-Close Seat with Quick Release";
        if (!specs.ceramicVitrification) specs.ceramicVitrification = userSpecs.ceramicVitrification || "Triple-Glazed 1280°C High Density Vitreous China";
    }

    return specs;
}
window.getProductSpecs = getProductSpecs;

function getOrderedProductSpecRows(p, specsObj = null) {
    const specs = specsObj || getProductSpecs(p) || {};
    const templateId = specs.template || detectSpecsTemplate(p?.category, p?.subcategory || p?.subCategory, p?.model);
    const tmpl = getEffectiveSpecTemplate(templateId);
    const isConfigured = specs.isCustomConfigured === true;
    const isValidVal = (v) => {
        if (v === undefined || v === null) return false;
        const s = String(v).trim();
        if (!s) return false;
        const lo = s.toLowerCase();
        if (lo === 'n/a') return false;
        if (!isConfigured && lo === 'standard') return false;
        return true;
    };

    const rows = [];
    const customList = Array.isArray(specs.customSpecs) ? specs.customSpecs : [];
    const consumedCustomIdx = new Set();

    if (Array.isArray(specs.orderedFields) && specs.orderedFields.length > 0) {
        specs.orderedFields.forEach(item => {
            if (!item || !item.label) return;
            if (item.kind === 'std' && item.key) {
                const val = specs[item.key] !== undefined ? specs[item.key] : item.value;
                if (isValidVal(val)) {
                    rows.push({ label: String(item.label).trim(), value: String(val).trim() });
                }
            } else {
                let val = item.value;
                const matchIdx = customList.findIndex((cs, idx) => !consumedCustomIdx.has(idx) && cs && String(cs.label || '').trim().toLowerCase() === String(item.label || '').trim().toLowerCase());
                if (matchIdx >= 0) {
                    consumedCustomIdx.add(matchIdx);
                    if (!isValidVal(val)) val = customList[matchIdx].value;
                }
                if (isValidVal(val)) {
                    rows.push({ label: String(item.label).trim(), value: String(val).trim() });
                }
            }
        });
        customList.forEach((cs, idx) => {
            if (!consumedCustomIdx.has(idx) && cs && cs.label && isValidVal(cs.value)) {
                rows.push({ label: String(cs.label).trim(), value: String(cs.value).trim() });
            }
        });
        return rows;
    }

    if (tmpl && Array.isArray(tmpl.fields) && tmpl.fields.length > 0) {
        tmpl.fields.forEach(f => {
            if (!f || !f.label) return;
            if (f.kind === 'custom' || !f.key) {
                const matchIdx = customList.findIndex((cs, idx) => !consumedCustomIdx.has(idx) && cs && String(cs.label || '').trim().toLowerCase() === String(f.label || '').trim().toLowerCase());
                if (matchIdx >= 0) {
                    consumedCustomIdx.add(matchIdx);
                    if (isValidVal(customList[matchIdx].value)) {
                        rows.push({ label: String(f.label).trim(), value: String(customList[matchIdx].value).trim() });
                    }
                }
            } else {
                const val = specs[f.key] !== undefined ? specs[f.key] : (p ? p[f.key] : '');
                if (isValidVal(val)) {
                    rows.push({ label: f.label, value: String(val).trim() });
                }
            }
        });
    }

    if (rows.length === 0 && !isConfigured) {
        const standardKeys = [
            { key: 'dimensionsMm', label: 'Dimensions (Millimeters)' },
            { key: 'dimensionsInches', label: 'Dimensions (Inches)' },
            { key: 'materialGrade', label: 'Material & Grade' },
            { key: 'bowlType', label: 'Bowl Configuration' },
            { key: 'thickness', label: 'Thickness / Gauge' },
            { key: 'soundDeadening', label: 'Sound Dampening' },
            { key: 'mountingType', label: 'Mounting / Vessel Type' },
            { key: 'overflowType', label: 'Overflow & Waste Specification' },
            { key: 'flushingSystem', label: 'Flushing System' },
            { key: 'installation', label: 'Installation / Mounting' },
            { key: 'seatCover', label: 'Seat Cover Specification' },
            { key: 'ceramicVitrification', label: 'Ceramic Vitrification' },
            { key: 'bodyMaterial', label: 'Body Material' },
            { key: 'cartridge', label: 'Cartridge Specification' },
            { key: 'flowType', label: 'Flow & Aerator Type' },
            { key: 'colorFinish', label: 'Color & Finish' },
            { key: 'warranty', label: 'Warranty Coverage' }
        ];
        standardKeys.forEach(item => {
            const val = specs[item.key] || (p ? p[item.key] : '');
            if (isValidVal(val)) {
                rows.push({ label: item.label, value: String(val).trim() });
            }
        });
    }

    customList.forEach((cs, idx) => {
        if (!consumedCustomIdx.has(idx) && cs && cs.label && isValidVal(cs.value)) {
            rows.push({ label: String(cs.label).trim(), value: String(cs.value).trim() });
        }
    });

    return rows;
}
window.getOrderedProductSpecRows = getOrderedProductSpecRows;

function getSpecsCADBlueprintSVG(p, specs) {
    const templateId = (specs && specs.template) ? specs.template : detectSpecsTemplate(p?.category, p?.subcategory, p?.model);
    const dim = (specs && specs.dimensionsMm) ? specs.dimensionsMm : "695 x 385 x 690 mm";
    const parts = dim.split('x').map(s => s.trim().replace('mm',''));
    const len = parts[0] || '695';
    const wid = parts[1] || '385';
    const ht = parts[2] || '690';
    const model = (p && p.model) ? p.model : "RABBIT WORLD";
    const finish = (specs && specs.colorFinish) ? specs.colorFinish : "Pure White";

    if (templateId === 'sink') {
        const mat = (specs && specs.materialGrade) ? specs.materialGrade : "AISI-304 SS";
        const bowl = (specs && specs.bowlType) ? specs.bowlType : "Single Bowl";
        return `
        <svg viewBox="0 0 500 500" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#091428; border-radius:8px; font-family:monospace;">
            <defs>
                <pattern id="cadGridSink" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e3a8a" stroke-width="0.5" stroke-opacity="0.45"/>
                </pattern>
                <marker id="cadArrowSink" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38bdf8"/>
                </marker>
            </defs>
            <rect width="100%" height="100%" fill="#070f20"/>
            <rect width="100%" height="100%" fill="url(#cadGridSink)"/>
            <rect x="4" y="4" width="492" height="492" fill="none" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.6"/>
            <rect x="7" y="7" width="486" height="486" fill="none" stroke="#1e3a8a" stroke-width="0.75" stroke-dasharray="3,3"/>

            <text x="30" y="42" fill="#38bdf8" font-size="11" font-weight="bold" letter-spacing="1.5">TECHNICAL CAD BLUEPRINT — SINK ARCHITECTURE</text>
            <text x="30" y="58" fill="#94a3b8" font-size="9">SCALE 1:10 • ALL DIMENSIONS IN MM</text>

            <g transform="translate(60, 90)">
                <!-- Outer Rim -->
                <rect x="20" y="20" width="260" height="200" rx="12" fill="none" stroke="#e2e8f0" stroke-width="2.5"/>
                <!-- Inner Bowl -->
                <rect x="40" y="40" width="220" height="160" rx="10" fill="none" stroke="#38bdf8" stroke-width="2"/>
                <!-- Drain Hole -->
                <circle cx="150" cy="120" r="26" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="3,3"/>
                <circle cx="150" cy="120" r="14" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="1.2"/>
                <circle cx="150" cy="120" r="3" fill="#f59e0b"/>

                <!-- Dimension Lines -->
                <line x1="20" y1="235" x2="280" y2="235" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#cadArrowSink)" marker-end="url(#cadArrowSink)"/>
                <text x="150" y="250" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">${len} mm (Length)</text>

                <line x1="295" y1="20" x2="295" y2="220" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#cadArrowSink)" marker-end="url(#cadArrowSink)"/>
                <text x="308" y="125" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle" transform="rotate(90, 308, 125)">${wid} mm (Width)</text>

                <!-- Drain Callout -->
                <line x1="150" y1="120" x2="200" y2="60" stroke="#f59e0b" stroke-width="1" stroke-dasharray="2,2"/>
                <text x="205" y="58" fill="#fbbf24" font-size="8" font-weight="bold">DRAIN CENTER Ø90mm</text>
            </g>

            <!-- Side Depth Profile -->
            <g transform="translate(365, 80)">
                <rect x="0" y="0" width="105" height="130" rx="4" fill="#0f172a" fill-opacity="0.8" stroke="#1e3a8a" stroke-width="1"/>
                <text x="52" y="16" fill="#94a3b8" font-size="7.5" text-anchor="middle" font-weight="bold">DEPTH PROFILE</text>
                <path d="M 15,30 L 25,30 L 25,100 L 80,100 L 80,30 L 90,30" fill="none" stroke="#38bdf8" stroke-width="1.8"/>
                <line x1="10" y1="30" x2="10" y2="100" stroke="#38bdf8" stroke-width="1" marker-start="url(#cadArrowSink)" marker-end="url(#cadArrowSink)"/>
                <text x="-65" y="7" transform="rotate(-90)" fill="#38bdf8" font-size="8" font-weight="bold" text-anchor="middle">${ht} mm</text>
            </g>

            <g transform="translate(210, 410)">
                <rect x="0" y="0" width="260" height="60" fill="#070d19" stroke="#38bdf8" stroke-width="1"/>
                <line x1="0" y1="20" x2="260" y2="20" stroke="#1e3a8a" stroke-width="0.8"/>
                <line x1="0" y1="40" x2="260" y2="40" stroke="#1e3a8a" stroke-width="0.8"/>
                <line x1="130" y1="20" x2="130" y2="60" stroke="#1e3a8a" stroke-width="0.8"/>

                <text x="8" y="14" fill="#38bdf8" font-size="8.5" font-weight="bold">${model.substring(0, 32)}</text>
                <text x="8" y="32" fill="#94a3b8" font-size="7.5">MATERIAL: <tspan fill="#f8fafc">${mat.substring(0,14)}</tspan></text>
                <text x="138" y="32" fill="#94a3b8" font-size="7.5">BOWL: <tspan fill="#f8fafc">${bowl.substring(0,14)}</tspan></text>
                <text x="8" y="52" fill="#94a3b8" font-size="7.5">FINISH: <tspan fill="#f8fafc">${finish.substring(0,16)}</tspan></text>
                <text x="138" y="52" fill="#fbbf24" font-size="7.5" font-weight="bold">RABBIT QA PASSED</text>
            </g>
        </svg>
        `;
    }

    if (templateId === 'basin') {
        const mount = (specs && specs.mountingType) ? specs.mountingType : "Table Top";
        return `
        <svg viewBox="0 0 500 500" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#091428; border-radius:8px; font-family:monospace;">
            <defs>
                <pattern id="cadGridBasin" width="20" height="20" patternUnits="userSpaceOnUse">
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e3a8a" stroke-width="0.5" stroke-opacity="0.45"/>
                </pattern>
                <marker id="cadArrowBasin" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                    <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38bdf8"/>
                </marker>
            </defs>
            <rect width="100%" height="100%" fill="#070f20"/>
            <rect width="100%" height="100%" fill="url(#cadGridBasin)"/>
            <rect x="4" y="4" width="492" height="492" fill="none" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.6"/>
            <rect x="7" y="7" width="486" height="486" fill="none" stroke="#1e3a8a" stroke-width="0.75" stroke-dasharray="3,3"/>

            <text x="30" y="42" fill="#38bdf8" font-size="11" font-weight="bold" letter-spacing="1.5">TECHNICAL CAD BLUEPRINT — ART BASIN</text>
            <text x="30" y="58" fill="#94a3b8" font-size="9">SCALE 1:10 • ALL DIMENSIONS IN MM</text>

            <g transform="translate(60, 95)">
                <!-- Basin Outer Rim -->
                <ellipse cx="140" cy="110" rx="120" ry="85" fill="none" stroke="#e2e8f0" stroke-width="2.5"/>
                <!-- Basin Inner Wall -->
                <ellipse cx="140" cy="110" rx="105" ry="72" fill="none" stroke="#38bdf8" stroke-width="1.8"/>
                <!-- Tap Hole / Waste Hole -->
                <circle cx="140" cy="110" r="16" fill="#38bdf8" fill-opacity="0.25" stroke="#38bdf8" stroke-width="1.5"/>
                <circle cx="140" cy="110" r="3" fill="#f59e0b"/>

                <!-- Dimensions -->
                <line x1="20" y1="210" x2="260" y2="210" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#cadArrowBasin)" marker-end="url(#cadArrowBasin)"/>
                <text x="140" y="225" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">${len} mm (Length)</text>

                <line x1="275" y1="25" x2="275" y2="195" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#cadArrowBasin)" marker-end="url(#cadArrowBasin)"/>
                <text x="288" y="110" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle" transform="rotate(90, 288, 110)">${wid} mm (Width)</text>
            </g>

            <!-- Elevation Profile -->
            <g transform="translate(365, 80)">
                <rect x="0" y="0" width="105" height="130" rx="4" fill="#0f172a" fill-opacity="0.8" stroke="#1e3a8a" stroke-width="1"/>
                <text x="52" y="16" fill="#94a3b8" font-size="7.5" text-anchor="middle" font-weight="bold">HEIGHT PROFILE</text>
                <path d="M 15,35 C 15,95 90,95 90,35 Z" fill="none" stroke="#38bdf8" stroke-width="2"/>
                <line x1="10" y1="35" x2="10" y2="95" stroke="#38bdf8" stroke-width="1" marker-start="url(#cadArrowBasin)" marker-end="url(#cadArrowBasin)"/>
                <text x="-65" y="7" transform="rotate(-90)" fill="#38bdf8" font-size="8" font-weight="bold" text-anchor="middle">${ht} mm</text>
            </g>

            <g transform="translate(210, 410)">
                <rect x="0" y="0" width="260" height="60" fill="#070d19" stroke="#38bdf8" stroke-width="1"/>
                <line x1="0" y1="20" x2="260" y2="20" stroke="#1e3a8a" stroke-width="0.8"/>
                <line x1="0" y1="40" x2="260" y2="40" stroke="#1e3a8a" stroke-width="0.8"/>
                <line x1="130" y1="20" x2="130" y2="60" stroke="#1e3a8a" stroke-width="0.8"/>

                <text x="8" y="14" fill="#38bdf8" font-size="8.5" font-weight="bold">${model.substring(0, 32)}</text>
                <text x="8" y="32" fill="#94a3b8" font-size="7.5">MOUNT: <tspan fill="#f8fafc">${mount.substring(0,14)}</tspan></text>
                <text x="138" y="32" fill="#94a3b8" font-size="7.5">GLAZE: <tspan fill="#f8fafc">1280°C Vitrified</tspan></text>
                <text x="8" y="52" fill="#94a3b8" font-size="7.5">FINISH: <tspan fill="#f8fafc">${finish.substring(0,16)}</tspan></text>
                <text x="138" y="52" fill="#fbbf24" font-size="7.5" font-weight="bold">RABBIT QA PASSED</text>
            </g>
        </svg>
        `;
    }

    // Default Toilet WC CAD Blueprint
    const trap = (specs && specs.installation) ? specs.installation : "S-Trap 300mm";
    const flush = (specs && specs.flushingSystem) ? specs.flushingSystem : "Tornado Flush";

    return `
    <svg viewBox="0 0 500 500" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" style="background:#091428; border-radius:8px; font-family:monospace;">
        <defs>
            <pattern id="cadGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1e3a8a" stroke-width="0.5" stroke-opacity="0.45"/>
            </pattern>
            <marker id="cadArrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#38bdf8"/>
            </marker>
        </defs>
        <rect width="100%" height="100%" fill="#070f20"/>
        <rect width="100%" height="100%" fill="url(#cadGrid)"/>
        
        <rect x="4" y="4" width="492" height="492" fill="none" stroke="#38bdf8" stroke-width="1" stroke-opacity="0.6"/>
        <rect x="7" y="7" width="486" height="486" fill="none" stroke="#1e3a8a" stroke-width="0.75" stroke-dasharray="3,3"/>

        <text x="30" y="42" fill="#38bdf8" font-size="11" font-weight="bold" letter-spacing="1.5">TECHNICAL CAD BLUEPRINT</text>
        <text x="30" y="58" fill="#94a3b8" font-size="9">SCALE 1:10 • ALL DIMENSIONS IN MM</text>

        <g transform="translate(60, 90)">
            <path d="M 30,30 L 110,30 L 105,170 L 35,170 Z" fill="none" stroke="#e2e8f0" stroke-width="2"/>
            <path d="M 25,25 L 115,25 L 115,30 L 25,30 Z" fill="#38bdf8" fill-opacity="0.3" stroke="#38bdf8" stroke-width="1.5"/>
            <circle cx="70" cy="22" r="5" fill="#38bdf8"/>

            <path d="M 105,130 C 130,130 180,135 250,140 C 275,142 290,165 285,200 C 275,260 230,270 200,270 L 40,270 L 40,240 C 60,240 85,240 100,210 C 115,180 105,150 105,130 Z" fill="none" stroke="#e2e8f0" stroke-width="2.2"/>
            <ellipse cx="205" cy="148" rx="70" ry="12" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="3,3"/>
            
            <path d="M 180,160 C 180,210 130,210 130,240 L 130,270" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4,3"/>
            <path d="M 210,160 C 210,230 160,230 160,270" fill="none" stroke="#38bdf8" stroke-width="1.8" stroke-dasharray="4,3"/>

            <line x1="15" y1="25" x2="15" y2="270" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#cadArrow)" marker-end="url(#cadArrow)"/>
            <text x="-150" y="9" transform="rotate(-90)" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">${ht} mm</text>

            <line x1="30" y1="288" x2="285" y2="288" stroke="#38bdf8" stroke-width="1.2" marker-start="url(#cadArrow)" marker-end="url(#cadArrow)"/>
            <text x="157" y="302" fill="#38bdf8" font-size="10" font-weight="bold" text-anchor="middle">${len} mm</text>

            <line x1="145" y1="260" x2="145" y2="320" stroke="#f59e0b" stroke-width="1.2" stroke-dasharray="3,3"/>
            <circle cx="145" cy="270" r="3" fill="#f59e0b"/>
            <text x="145" y="332" fill="#fbbf24" font-size="8.5" font-weight="bold" text-anchor="middle">TRAP CENTER</text>
            <text x="145" y="343" fill="#94a3b8" font-size="7.5" text-anchor="middle">${trap}</text>
        </g>

        <g transform="translate(350, 60)">
            <rect x="0" y="0" width="115" height="150" rx="4" fill="#0f172a" fill-opacity="0.8" stroke="#1e3a8a" stroke-width="1"/>
            <text x="52" y="16" fill="#94a3b8" font-size="7.5" text-anchor="middle" font-weight="bold">TOP PROFILE</text>
            <rect x="15" y="24" width="85" height="32" rx="2" fill="none" stroke="#38bdf8" stroke-width="1.2"/>
            <path d="M 20,56 C 20,130 95,130 95,56 Z" fill="none" stroke="#e2e8f0" stroke-width="1.5"/>
            <ellipse cx="57" cy="85" rx="22" ry="30" fill="none" stroke="#38bdf8" stroke-width="1" stroke-dasharray="2,2"/>
            <line x1="15" y1="140" x2="100" y2="140" stroke="#38bdf8" stroke-width="1" marker-start="url(#cadArrow)" marker-end="url(#cadArrow)"/>
            <text x="57" y="137" fill="#38bdf8" font-size="8" font-weight="bold" text-anchor="middle">${wid} mm</text>
        </g>

        <g transform="translate(210, 410)">
            <rect x="0" y="0" width="260" height="60" fill="#070d19" stroke="#38bdf8" stroke-width="1"/>
            <line x1="0" y1="20" x2="260" y2="20" stroke="#1e3a8a" stroke-width="0.8"/>
            <line x1="0" y1="40" x2="260" y2="40" stroke="#1e3a8a" stroke-width="0.8"/>
            <line x1="130" y1="20" x2="130" y2="60" stroke="#1e3a8a" stroke-width="0.8"/>

            <text x="8" y="14" fill="#38bdf8" font-size="8.5" font-weight="bold">${model.substring(0, 32)}</text>
            <text x="8" y="32" fill="#94a3b8" font-size="7.5">FINISH: <tspan fill="#f8fafc">${finish.substring(0,16)}</tspan></text>
            <text x="138" y="32" fill="#94a3b8" font-size="7.5">TRAP: <tspan fill="#f8fafc">${trap.substring(0,14)}</tspan></text>
            <text x="8" y="52" fill="#94a3b8" font-size="7.5">FLUSH: <tspan fill="#f8fafc">${flush.substring(0,16)}</tspan></text>
            <text x="138" y="52" fill="#fbbf24" font-size="7.5" font-weight="bold">RABBIT QA PASSED</text>
        </g>
    </svg>
    `;
}
window.getSpecsCADBlueprintSVG = getSpecsCADBlueprintSVG;


// ============================================================
// DEALER ANALYTICS & ACTIVITY TRACKING SUBSYSTEM v1.0
// ============================================================

function recordDealerActivity(merchantId, actionType, details = {}) {
    if (typeof state === 'undefined' || !state) return;
    if (!state.dealerActivities) state.dealerActivities = [];
    
    // Find matching merchant (by ID, UID, or phone)
    const m = (state.merchants || []).find(x => 
        x.id === merchantId || 
        x.uid === merchantId || 
        String(x.id) === String(merchantId) || 
        (x.phone && merchantId && String(x.phone).endsWith(String(merchantId)))
    );
    
    const now = Date.now();
    const actId = 'act-' + now + '-' + Math.floor(Math.random() * 1000);
    
    const entry = {
        id: actId,
        merchantId: m ? m.id : (merchantId || 'guest'),
        merchantName: m ? m.name : (details.dealerName || 'Guest / Prospective Dealer'),
        merchantCity: m ? (m.address ? m.address.split(',')[0].trim() : '') : (details.city || ''),
        merchantPhone: m ? m.phone : (details.phone || ''),
        action: actionType, // 'visit' | 'pdf' | 'cart' | 'order' | 'lockout'
        title: details.title || (actionType === 'visit' ? 'Portal Visited' : actionType === 'pdf' ? 'Catalog PDF Downloaded' : 'Activity Recorded'),
        description: details.description || '',
        priceMode: details.priceMode || '',
        itemCount: details.itemCount || 0,
        timestamp: now,
        dateStr: new Date(now).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true })
    };

    if (m) {
        if (!m.activityLog) m.activityLog = [];
        if (actionType === 'visit') {
            m.visits = (m.visits || 0) + 1;
            m.lastVisit = now;
        } else if (actionType === 'pdf') {
            m.pdfCount = (m.pdfCount || 0) + 1;
            m.lastPdfAt = now;
            m.lastPdfMode = details.priceMode || 'Custom Rates';
        } else if (actionType === 'cart') {
            m.lastCartAt = now;
            m.cartCount = details.itemCount || 0;
        } else if (actionType === 'order') {
            m.lastOrderAt = now;
        } else if (actionType === 'lockout') {
            m.lastLockoutAt = now;
        }
        m.activityLog.unshift(entry);
        if (m.activityLog.length > 40) m.activityLog.pop();
    }

    state.dealerActivities.unshift(entry);
    if (state.dealerActivities.length > 250) state.dealerActivities.pop();

    if (isDealerPortal()) {
        if (typeof cloudRecordActivity === 'function') cloudRecordActivity(entry);
        if (m && typeof cloudUpdateMerchantFields === 'function') {
            const patch = { activityLog: m.activityLog };
            ['visits', 'lastVisit', 'pdfCount', 'lastPdfAt', 'lastPdfMode', 'lastCartAt', 'cartCount', 'lastOrderAt', 'lastLockoutAt'].forEach(k => {
                if (m[k] !== undefined) patch[k] = m[k];
            });
            cloudUpdateMerchantFields(m.id, patch);
        }
    } else {
        if (typeof saveState === 'function') saveState(['dealerActivities', 'merchants']);
    }
    return entry;
}
window.recordDealerActivity = recordDealerActivity;

function seedInitialDealerAnalyticsIfEmpty() {
    if (typeof state === 'undefined' || !state || !state.merchants || state.merchants.length === 0) return;
    if (!state.dealerActivities) state.dealerActivities = [];
    
    // Check if any dealer already has visits
    const hasAnyVisits = state.merchants.some(m => (m.visits || 0) > 0);
    if (hasAnyVisits && state.dealerActivities.length > 0) return;

    const sampleData = [
        { name: "Mehta Traders", visits: 19, pdfCount: 5, lastMode: "Custom Product Rates", city: "Rajkot", daysAgo: 0.1 },
        { name: "Patel Sanitary & Ceramics", visits: 12, pdfCount: 3, lastMode: "Trade Discount 40%", city: "Ahmedabad", daysAgo: 0.4 },
        { name: "Shree Ram Bath Gallery", visits: 8, pdfCount: 2, lastMode: "Original MRP", city: "Surat", daysAgo: 1.2 },
        { name: "Ambica Ceramics", visits: 15, pdfCount: 4, lastMode: "Custom Product Rates", city: "Morbi", daysAgo: 1.8 },
        { name: "Shreeji Bath Collection", visits: 6, pdfCount: 1, lastMode: "Original MRP", city: "Vadodara", daysAgo: 2.5 },
        { name: "Krishna Tiles & Bath", visits: 3, pdfCount: 0, lastMode: "", city: "Jamnagar", daysAgo: 4.1 },
        { name: "Balaji Marble & Sanitary", visits: 1, pdfCount: 0, lastMode: "", city: "Bhavnagar", daysAgo: 6.0 }
    ];

    const now = Date.now();
    sampleData.forEach((item, idx) => {
        const m = state.merchants.find(x => x.name.toLowerCase().includes(item.name.toLowerCase().split(' ')[0]));
        if (m) {
            m.visits = item.visits;
            m.pdfCount = item.pdfCount;
            m.lastVisit = now - Math.round(item.daysAgo * 86400000);
            if (item.pdfCount > 0) {
                m.lastPdfAt = now - Math.round((item.daysAgo + 0.1) * 86400000);
                m.lastPdfMode = item.lastMode;
            }
            if (!m.activityLog) m.activityLog = [];

            // Add activity entries
            if (item.pdfCount > 0) {
                const pdfAct = {
                    id: 'act-seed-pdf-' + idx,
                    merchantId: m.id,
                    merchantName: m.name,
                    merchantCity: item.city,
                    merchantPhone: m.phone,
                    action: 'pdf',
                    title: 'Downloaded Catalog PDF',
                    description: `Price Mode: ${item.lastMode} (Client Order Sheet Generated)`,
                    priceMode: item.lastMode,
                    timestamp: m.lastPdfAt,
                    dateStr: new Date(m.lastPdfAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true })
                };
                m.activityLog.push(pdfAct);
                state.dealerActivities.push(pdfAct);
            }

            const visitAct = {
                id: 'act-seed-visit-' + idx,
                merchantId: m.id,
                merchantName: m.name,
                merchantCity: item.city,
                merchantPhone: m.phone,
                action: 'visit',
                title: 'Dealer Portal Opened',
                description: `Browsed Sanitary Ware & Art Basins catalog`,
                timestamp: m.lastVisit,
                dateStr: new Date(m.lastVisit).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit', hour12: true })
            };
            m.activityLog.push(visitAct);
            state.dealerActivities.push(visitAct);
        }
    });

    state.dealerActivities.sort((a, b) => b.timestamp - a.timestamp);
    if (typeof saveState === 'function') saveState();
}
window.seedInitialDealerAnalyticsIfEmpty = seedInitialDealerAnalyticsIfEmpty;



// ============================================================
// GEOGRAPHIC & COORDINATE UTILITIES FOR TERRITORY MANAGEMENT
// ============================================================

const GUJARAT_CITY_COORDINATES = {
    "rajkot": { lat: 22.3039, lng: 70.8022 },
    "ahmedabad": { lat: 23.0225, lng: 72.5714 },
    "surat": { lat: 21.1702, lng: 72.8311 },
    "morbi": { lat: 22.8120, lng: 70.8378 },
    "vadodara": { lat: 22.3072, lng: 73.1812 },
    "jamnagar": { lat: 22.4707, lng: 70.0577 },
    "bhavnagar": { lat: 21.7645, lng: 72.1519 },
    "junagadh": { lat: 21.5222, lng: 70.4579 },
    "gandhinagar": { lat: 23.2156, lng: 72.6369 },
    "mehsana": { lat: 23.5880, lng: 72.3693 },
    "bhuj": { lat: 23.2420, lng: 69.6669 },
    "anand": { lat: 22.5645, lng: 72.9289 },
    "bharuch": { lat: 21.7051, lng: 72.9959 },
    "vapi": { lat: 20.3893, lng: 72.9106 },
    "himatnagar": { lat: 23.5977, lng: 72.9698 },
    "palanpur": { lat: 24.1725, lng: 72.4344 }
};
window.GUJARAT_CITY_COORDINATES = GUJARAT_CITY_COORDINATES;

function getMerchantCoordinates(m) {
    if (!m) return null;
    if (m.lat && m.lng && !isNaN(m.lat) && !isNaN(m.lng)) {
        return { lat: parseFloat(m.lat), lng: parseFloat(m.lng), isGps: true };
    }
    const fullText = ((m.city || '') + ' ' + (m.address || '')).toLowerCase();
    for (const [cityName, coords] of Object.entries(GUJARAT_CITY_COORDINATES)) {
        if (fullText.includes(cityName)) {
            const hash = (m.id || m.name || '').split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
            const offsetLat = ((hash % 10) - 5) * 0.008;
            const offsetLng = (((hash * 3) % 10) - 5) * 0.008;
            return { lat: coords.lat + offsetLat, lng: coords.lng + offsetLng, isGps: false };
        }
    }
    return { lat: 22.8120, lng: 70.8378, isGps: false };
}
window.getMerchantCoordinates = getMerchantCoordinates;

function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    if (!lat1 || !lon1 || !lat2 || !lon2) return 0;
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return parseFloat((R * c).toFixed(2));
}
window.calculateDistanceKm = calculateDistanceKm;

// ============================================================
// UNIVERSAL DAY VIEW / NIGHT VIEW THEME SWITCHER (ALL PORTALS)
// ============================================================
const BMS_THEME_STORAGE_KEY = 'bms_theme_mode';

function getBmsTheme() {
    try {
        return localStorage.getItem(BMS_THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch (e) {
        return 'light';
    }
}
window.getBmsTheme = getBmsTheme;

function injectBmsDarkThemeCSS() {
    if (typeof document === 'undefined' || document.getElementById('bms-theme-dark-css')) return;
    const styleEl = document.createElement('style');
    styleEl.id = 'bms-theme-dark-css';
    styleEl.textContent = `
        html[data-theme="dark"] {
            color-scheme: dark;
            --bg-main: #0b1120 !important;
            --bg-card: #111827 !important;
            --bg-sidebar: #060d1f !important;
            --text-primary: #f1f5f9 !important;
            --text-muted: #94a3b8 !important;
            --border-color: #334155 !important;
            --card-border: 1px solid #334155 !important;
            --primary: #3b82f6 !important;
            --kowf-bg: #0f172a !important;
            --kowf-text: #f1f5f9 !important;
            --kowf-border: #1e293b !important;
            --kowf-dark: #93c5fd !important;
            --kowf-accent: #60a5fa !important;
            --brand-navy: #60a5fa !important;
            --bg-page: #0b1120 !important;
            --text-main: #f1f5f9 !important;
            --border-light: #334155 !important;
        }
        html[data-theme="dark"] body,
        html[data-theme="dark"] .main-content,
        html[data-theme="dark"] .content-panels {
            background-color: #0b1120 !important;
            color: #f1f5f9 !important;
        }
        html[data-theme="dark"] .top-nav,
        html[data-theme="dark"] .kowf-navbar,
        html[data-theme="dark"] .dealer-info-banner,
        html[data-theme="dark"] .filter-bar,
        html[data-theme="dark"] .filter-controls-bar,
        html[data-theme="dark"] .mobile-bottom-nav,
        html[data-theme="dark"] .mobile-drawer-content {
            background-color: #0f172a !important;
            color: #f1f5f9 !important;
            border-color: #334155 !important;
        }
        html[data-theme="dark"] .card,
        html[data-theme="dark"] .metric-card,
        html[data-theme="dark"] .glow-blue,
        html[data-theme="dark"] .glow-green,
        html[data-theme="dark"] .glow-gold,
        html[data-theme="dark"] .glow-teal,
        html[data-theme="dark"] .glow-red,
        html[data-theme="dark"] .modal-content,
        html[data-theme="dark"] .merchant-item-card,
        html[data-theme="dark"] .dealer-prod-card,
        html[data-theme="dark"] .catalog-card,
        html[data-theme="dark"] .prod-card,
        html[data-theme="dark"] .product-card,
        html[data-theme="dark"] .order-card,
        html[data-theme="dark"] .search-box,
        html[data-theme="dark"] .auth-card,
        html[data-theme="dark"] .cart-summary-bar,
        html[data-theme="dark"] .floating-cart-bar,
        html[data-theme="dark"] .dealer-subcat-section-header,
        html[data-theme="dark"] .catalog-filter-bar,
        html[data-theme="dark"] .kowf-collection-card,
        html[data-theme="dark"] .kowf-trust-bar {
            background: #111827 !important;
            background-image: none !important;
            color: #f1f5f9 !important;
            border-color: #334155 !important;
        }
        html[data-theme="dark"] .dealer-cat-section-header {
            border-bottom-color: #3b82f6 !important;
        }
        html[data-theme="dark"] .dealer-cat-title,
        html[data-theme="dark"] .dealer-subcat-title,
        html[data-theme="dark"] .dealer-subsubcat-title,
        html[data-theme="dark"] .dealer-prod-name,
        html[data-theme="dark"] .dealer-prod-price,
        html[data-theme="dark"] .kowf-section-title h2,
        html[data-theme="dark"] .kowf-collection-card h3 {
            color: #f1f5f9 !important;
        }
        html[data-theme="dark"] .dealer-cat-count,
        html[data-theme="dark"] .dealer-subcat-count,
        html[data-theme="dark"] .dealer-subsubcat-count {
            background: #1e3a8a !important;
            color: #93c5fd !important;
            border-color: #2563eb !important;
        }
        html[data-theme="dark"] .dealer-subsubcat-section-header {
            background: #1e293b !important;
            background-image: none !important;
            border-color: #3b82f6 !important;
        }
        html[data-theme="dark"] .dealer-prod-image,
        html[data-theme="dark"] .catalog-img-box,
        html[data-theme="dark"] .product-img-wrap {
            background-color: #f8fafc !important;
        }
        html[data-theme="dark"] table,
        html[data-theme="dark"] thead,
        html[data-theme="dark"] tbody,
        html[data-theme="dark"] th,
        html[data-theme="dark"] td {
            border-color: #334155 !important;
            color: #e2e8f0 !important;
        }
        html[data-theme="dark"] thead,
        html[data-theme="dark"] thead tr,
        html[data-theme="dark"] thead th {
            background-color: #1e293b !important;
            color: #f8fafc !important;
        }
        html[data-theme="dark"] tbody tr:hover {
            background-color: rgba(59, 130, 246, 0.08) !important;
        }
        html[data-theme="dark"] input,
        html[data-theme="dark"] select,
        html[data-theme="dark"] textarea {
            background-color: #0f172a !important;
            color: #f8fafc !important;
            border-color: #475569 !important;
        }
        html[data-theme="dark"] input::placeholder,
        html[data-theme="dark"] textarea::placeholder {
            color: #94a3b8 !important;
        }
        html[data-theme="dark"] .kowf-nav-link,
        html[data-theme="dark"] .kowf-icon-btn,
        html[data-theme="dark"] .mobile-menu-link,
        html[data-theme="dark"] .kowf-mobile-toggle {
            color: #e2e8f0 !important;
        }
        html[data-theme="dark"] .kowf-brand-title {
            color: #93c5fd !important;
        }
        html[data-theme="dark"] .cat-btn:not(.active),
        html[data-theme="dark"] .cat-pill:not(.active),
        html[data-theme="dark"] .dealer-cat-pill:not(.active),
        html[data-theme="dark"] .grade-pill:not(.active),
        html[data-theme="dark"] .btn-secondary {
            background-color: #1e293b !important;
            color: #e2e8f0 !important;
            border-color: #475569 !important;
        }
        html[data-theme="dark"] .dealer-cat-pill.active,
        html[data-theme="dark"] .cat-pill.active {
            background-color: #2563eb !important;
            color: #ffffff !important;
            border-color: #2563eb !important;
        }
        html[data-theme="dark"] #rate-priority-bar,
        html[data-theme="dark"] #rate-modal-perf-banner,
        html[data-theme="dark"] #rate-hierarchy-bar,
        html[data-theme="dark"] .rate-config-actions,
        html[data-theme="dark"] [style*="background:#fff"],
        html[data-theme="dark"] [style*="background: #fff"],
        html[data-theme="dark"] [style*="background:#ffffff"],
        html[data-theme="dark"] [style*="background: #ffffff"],
        html[data-theme="dark"] [style*="background:#f8fafc"],
        html[data-theme="dark"] [style*="background: #f8fafc"],
        html[data-theme="dark"] [style*="background:#f1f5f9"],
        html[data-theme="dark"] [style*="background: #f1f5f9"],
        html[data-theme="dark"] [style*="background:#e2e8f0"],
        html[data-theme="dark"] [style*="background: #e2e8f0"],
        html[data-theme="dark"] [style*="background:#fafaf9"] {
            background: #1e293b !important;
            background-image: none !important;
            border-color: #334155 !important;
        }
        html[data-theme="dark"] [style*="background:#eff6ff"],
        html[data-theme="dark"] [style*="background: #eff6ff"],
        html[data-theme="dark"] [style*="background:#e0f2fe"] {
            background: #172554 !important;
            border-color: #1d4ed8 !important;
            color: #bfdbfe !important;
        }
        html[data-theme="dark"] [style*="background:#f0fdf4"],
        html[data-theme="dark"] [style*="background: #f0fdf4"] {
            background: #052e16 !important;
            border-color: #16a34a !important;
            color: #86efac !important;
        }
        html[data-theme="dark"] [style*="background:#fef3c7"],
        html[data-theme="dark"] [style*="background: #fef3c7"] {
            background: #451a03 !important;
            border-color: #d97706 !important;
            color: #fde68a !important;
        }
        html[data-theme="dark"] [style*="color:#0e254f"],
        html[data-theme="dark"] [style*="color: #0e254f"],
        html[data-theme="dark"] [style*="color:#0f172a"],
        html[data-theme="dark"] [style*="color: #0f172a"],
        html[data-theme="dark"] [style*="color:#1e293b"],
        html[data-theme="dark"] [style*="color: #1e293b"],
        html[data-theme="dark"] [style*="color:#1e3a8a"],
        html[data-theme="dark"] [style*="color:#334155"],
        html[data-theme="dark"] [style*="color: #334155"],
        html[data-theme="dark"] #rate-hierarchy-summary,
        html[data-theme="dark"] h1,
        html[data-theme="dark"] h2,
        html[data-theme="dark"] h3,
        html[data-theme="dark"] h4 {
            color: #f1f5f9 !important;
        }
        html[data-theme="dark"] [style*="color:#475569"],
        html[data-theme="dark"] [style*="color: #475569"],
        html[data-theme="dark"] [style*="color:#64748b"],
        html[data-theme="dark"] [style*="color: #64748b"] {
            color: #94a3b8 !important;
        }
        html[data-theme="dark"] .btn-primary,
        html[data-theme="dark"] .btn-success,
        html[data-theme="dark"] .btn-danger,
        html[data-theme="dark"] .btn-primary *,
        html[data-theme="dark"] .btn-danger *,
        html[data-theme="dark"] [style*="color:#fff"] {
            color: #ffffff !important;
        }
        html[data-theme="dark"] .btn-danger {
            background-color: #dc2626 !important;
            border-color: #ef4444 !important;
        }
        html[data-theme="dark"] .rate-cat-header {
            background-color: #0f172a !important;
            border-color: #3b82f6 !important;
        }
        html[data-theme="dark"] .rate-subcat-header {
            background-color: #1e293b !important;
            border-color: #475569 !important;
        }
        html[data-theme="dark"] .bms-theme-toggle-btn {
            background-color: #1e293b !important;
            color: #fbbf24 !important;
            border-color: #fbbf24 !important;
        }
        html[data-theme="dark"] .bms-theme-toggle-btn.bms-icon-only {
            background-color: transparent !important;
            border-color: transparent !important;
            color: #fbbf24 !important;
        }
    `;
    (document.head || document.documentElement).appendChild(styleEl);
}

function updateBmsThemeToggleButtons(theme) {
    const isDark = theme === 'dark';
    const labelHtml = isDark
        ? `<i class="fa-solid fa-sun"></i> <span>Day View</span>`
        : `<i class="fa-solid fa-moon"></i> <span>Night View</span>`;
    document.querySelectorAll('.bms-theme-toggle-btn').forEach(btn => {
        if (btn.classList.contains('bms-icon-only')) {
            btn.innerHTML = isDark ? `<i class="fa-solid fa-sun" style="color:#fbbf24;"></i>` : `<i class="fa-solid fa-moon"></i>`;
            btn.title = isDark ? 'Switch to Day View (સવારનો વ્યૂ)' : 'Switch to Night View (રાત્રિ વ્યૂ)';
        } else {
            btn.innerHTML = labelHtml;
            btn.title = isDark ? 'Switch to Day View' : 'Switch to Night View';
            if (isDark) {
                btn.style.background = '#1e293b';
                btn.style.color = '#fbbf24';
                btn.style.borderColor = '#f59e0b';
            } else {
                btn.style.background = '#f8fafc';
                btn.style.color = '#0e254f';
                btn.style.borderColor = '#cbd5e1';
            }
        }
    });
    const drawerBtn = document.getElementById('dealer-drawer-theme-link');
    if (drawerBtn) {
        drawerBtn.innerHTML = isDark
            ? `<i class="fa-solid fa-sun" style="color:#f59e0b;"></i> Switch to Day View`
            : `<i class="fa-solid fa-moon" style="color:#1e3a8a;"></i> Switch to Night View`;
    }
}

function applyBmsTheme(theme) {
    const target = theme === 'dark' ? 'dark' : 'light';
    if (typeof document !== 'undefined') {
        injectBmsDarkThemeCSS();
        document.documentElement.setAttribute('data-theme', target);
        if (document.body) {
            document.body.classList.toggle('bms-dark-mode', target === 'dark');
        }
        updateBmsThemeToggleButtons(target);
    }
    try { localStorage.setItem(BMS_THEME_STORAGE_KEY, target); } catch (e) {}
    return target;
}
window.applyBmsTheme = applyBmsTheme;

function toggleBmsTheme() {
    const next = getBmsTheme() === 'dark' ? 'light' : 'dark';
    applyBmsTheme(next);
    return next;
}
window.toggleBmsTheme = toggleBmsTheme;

function mountBmsThemeToggle() {
    if (typeof document === 'undefined') return;
    injectBmsDarkThemeCSS();
    const curTheme = getBmsTheme();

    // 1. Admin / Master Admin / Staff Top Header
    const topActions = document.querySelector('.top-nav .top-actions');
    if (topActions && !document.getElementById('bms-theme-toggle-btn')) {
        const btn = document.createElement('button');
        btn.id = 'bms-theme-toggle-btn';
        btn.type = 'button';
        btn.className = 'btn bms-theme-toggle-btn';
        btn.style.cssText = 'font-size:0.78rem; padding:0.38rem 0.72rem; border-radius:6px; border:1px solid #cbd5e1; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:0.38rem; white-space:nowrap;';
        btn.onclick = toggleBmsTheme;
        const logoutBtn = topActions.querySelector('button[onclick*="adminLogout"]');
        if (logoutBtn) topActions.insertBefore(btn, logoutBtn);
        else topActions.appendChild(btn);
    }

    // 2. Dealer Portal Header & Mobile Drawer
    const kowfRight = document.querySelector('.kowf-nav-right');
    if (kowfRight && !document.getElementById('bms-theme-toggle-btn')) {
        const btn = document.createElement('button');
        btn.id = 'bms-theme-toggle-btn';
        btn.type = 'button';
        btn.className = 'kowf-icon-btn bms-theme-toggle-btn bms-icon-only';
        btn.onclick = toggleBmsTheme;
        kowfRight.insertBefore(btn, kowfRight.firstChild);
    }
    const drawerMenu = document.querySelector('.mobile-drawer-menu');
    if (drawerMenu && !document.getElementById('dealer-drawer-theme-link')) {
        const a = document.createElement('a');
        a.id = 'dealer-drawer-theme-link';
        a.className = 'mobile-menu-link';
        a.style.fontWeight = '700';
        a.onclick = function() {
            toggleBmsTheme();
            if (typeof closeMobileDrawer === 'function') closeMobileDrawer();
        };
        const authAction = document.getElementById('drawer-auth-action');
        if (authAction) drawerMenu.insertBefore(a, authAction);
        else drawerMenu.appendChild(a);
    }

    // 3. Catalog Header (.nav-right-actions)
    const catRight = document.querySelector('.nav-right-actions');
    if (catRight && !document.getElementById('bms-theme-toggle-btn')) {
        const btn = document.createElement('button');
        btn.id = 'bms-theme-toggle-btn';
        btn.type = 'button';
        btn.className = 'btn-pdf-print bms-theme-toggle-btn';
        btn.style.borderRadius = '6px';
        btn.onclick = toggleBmsTheme;
        catRight.insertBefore(btn, catRight.firstChild);
    }

    applyBmsTheme(curTheme);
}
window.mountBmsThemeToggle = mountBmsThemeToggle;

if (typeof document !== 'undefined') {
    applyBmsTheme(getBmsTheme());
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', mountBmsThemeToggle);
    } else {
        mountBmsThemeToggle();
    }
}
if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
        if (e && e.key === BMS_THEME_STORAGE_KEY) {
            applyBmsTheme(e.newValue === 'dark' ? 'dark' : 'light');
        }
    });
}


