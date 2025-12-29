# Dine&Dash — Online Food Ordering Application

A modern, responsive online food ordering application built using 
## Features

### User (Menu / Dashboard)
- Browse menu items
- Filter by category + search
- Add to cart (real-time cart updates)
- Increase/decrease quantity, remove items
- Live total calculation
- Checkout form with validation (UK phone format)
- Place order → redirects to Thank You page
- Orders persist using LocalStorage

### Admin
- Admin login protection
- Add / edit / delete menu items
- Load starter menu via AJAX `fetch()` from `data/menu.json`
- View orders placed by users (Order ID, name, total, time)
- View full order details in a modal
- Orders persist using LocalStorage

## Tech Used
- HTML5
- CSS3 (custom modern UI)
- JavaScript (DOM, events, validation, LocalStorage)
- Bootstrap 5
- AJAX (Fetch API)

## How to Run
Because the app uses `fetch()` to load `data/menu.json`, run it with a local server:

## Admin Login (Demo)
- Email: `admin@dinedash.com`
- Password: `admin123`


## Data Storage
- Menu items: `localStorage["dd_menu_items"]`
- Cart: `localStorage["dd_cart"]`
- Orders: `localStorage["dd_orders"]`


made by Anthony Hill 
