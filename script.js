class RecipeFinder {
    constructor() {
        this.apiBaseUrl = 'https://www.themealdb.com/api/json/v1/1';
        this.currentUser = null;
        this.initializeElements();
        this.initializeAuth();
        this.attachEventListeners();
    }

    initializeAuth() {
        // Check if user is already logged in
        const savedUser = localStorage.getItem('recipeFinderUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.showMainApp();
        } else {
            this.showAuthModal();
        }
    }

    initializeElements() {
        // Auth elements
        this.authModal = document.getElementById('authModal');
        this.loginForm = document.getElementById('loginForm');
        this.signupForm = document.getElementById('signupForm');
        this.loginFormElement = document.getElementById('loginFormElement');
        this.signupFormElement = document.getElementById('signupFormElement');
        this.showSignupBtn = document.getElementById('showSignup');
        this.showLoginBtn = document.getElementById('showLogin');
        this.authError = document.getElementById('authError');
        this.logoutBtn = document.getElementById('logoutBtn');
        this.userWelcome = document.getElementById('userWelcome');
        this.mainHeader = document.getElementById('mainHeader');
        this.mainContent = document.getElementById('mainContent');
        
        // Search elements
        this.searchInput = document.getElementById('searchInput');
        this.searchBtn = document.getElementById('searchBtn');
        this.searchError = document.getElementById('searchError');
        
        // Display elements
        this.loading = document.getElementById('loading');
        this.resultsSection = document.getElementById('resultsSection');
        this.resultsTitle = document.getElementById('resultsTitle');
        this.recipesGrid = document.getElementById('recipesGrid');
        this.noResults = document.getElementById('noResults');
        this.welcomeMessage = document.getElementById('welcomeMessage');
        this.tryAgainBtn = document.getElementById('tryAgainBtn');
        
        // Modal elements
        this.recipeModal = document.getElementById('recipeModal');
        this.modalTitle = document.getElementById('modalTitle');
        this.modalContent = document.getElementById('modalContent');
        this.closeModal = document.getElementById('closeModal');
        
        // Suggestion buttons
        this.suggestionBtns = document.querySelectorAll('.suggestion-btn');
        
        // Featured recipe cards
        this.featuredCards = document.querySelectorAll('.featured-card');
    }

    attachEventListeners() {
        // Search functionality
        this.searchBtn.addEventListener('click', () => this.handleSearch());
        this.searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleSearch();
            }
        });

        // Suggestion buttons
        this.suggestionBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const query = btn.getAttribute('data-query');
                this.searchInput.value = query;
                this.handleSearch();
            });
        });

        // Featured recipe cards
        this.featuredCards.forEach(card => {
            card.addEventListener('click', () => {
                const query = card.getAttribute('data-search');
                this.searchInput.value = query;
                this.handleSearch();
            });
        });

        // Authentication event listeners
        this.showSignupBtn.addEventListener('click', () => this.showSignupForm());
        this.showLoginBtn.addEventListener('click', () => this.showLoginForm());
        this.loginFormElement.addEventListener('submit', (e) => this.handleLogin(e));
        this.signupFormElement.addEventListener('submit', (e) => this.handleSignup(e));
        this.logoutBtn.addEventListener('click', () => this.handleLogout());

        // Try again button
        this.tryAgainBtn.addEventListener('click', () => {
            this.hideAllSections();
            this.welcomeMessage.classList.remove('hidden');
            this.searchInput.focus();
        });

        // Modal functionality
        this.closeModal.addEventListener('click', () => this.hideModal());
        this.recipeModal.addEventListener('click', (e) => {
            if (e.target === this.recipeModal) {
                this.hideModal();
            }
        });

        // Escape key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !this.recipeModal.classList.contains('hidden')) {
                this.hideModal();
            }
        });
    }

    showAuthModal() {
        this.authModal.classList.remove('hidden');
        this.mainHeader.classList.add('hidden');
        this.mainContent.classList.add('hidden');
    }

    hideAuthModal() {
        this.authModal.classList.add('hidden');
    }

    showMainApp() {
        this.hideAuthModal();
        this.mainHeader.classList.remove('hidden');
        this.mainContent.classList.remove('hidden');
        if (this.currentUser) {
            this.userWelcome.textContent = `Welcome, ${this.currentUser.name}!`;
        }
    }

    showLoginForm() {
        this.loginForm.classList.remove('hidden');
        this.signupForm.classList.add('hidden');
        this.hideAuthError();
    }

    showSignupForm() {
        this.loginForm.classList.add('hidden');
        this.signupForm.classList.remove('hidden');
        this.hideAuthError();
    }

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        // Simple validation
        if (!email || !password) {
            this.showAuthError('Please fill in all fields');
            return;
        }

        // Check if user exists in localStorage
        const users = JSON.parse(localStorage.getItem('recipeFinderUsers') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('recipeFinderUser', JSON.stringify(user));
            this.showMainApp();
        } else {
            this.showAuthError('Invalid email or password');
        }
    }

    handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signupName').value;
        const email = document.getElementById('signupEmail').value;
        const password = document.getElementById('signupPassword').value;

        // Simple validation
        if (!name || !email || !password) {
            this.showAuthError('Please fill in all fields');
            return;
        }

        if (password.length < 6) {
            this.showAuthError('Password must be at least 6 characters');
            return;
        }

        // Check if user already exists
        const users = JSON.parse(localStorage.getItem('recipeFinderUsers') || '[]');
        if (users.find(u => u.email === email)) {
            this.showAuthError('User with this email already exists');
            return;
        }

        // Create new user
        const newUser = { name, email, password, id: Date.now() };
        users.push(newUser);
        localStorage.setItem('recipeFinderUsers', JSON.stringify(users));
        
        this.currentUser = newUser;
        localStorage.setItem('recipeFinderUser', JSON.stringify(newUser));
        this.showMainApp();
    }

    handleLogout() {
        this.currentUser = null;
        localStorage.removeItem('recipeFinderUser');
        this.showAuthModal();
        this.showLoginForm();
        
        // Reset forms
        this.loginFormElement.reset();
        this.signupFormElement.reset();
        
        // Reset app state
        this.hideAllSections();
        this.welcomeMessage.classList.remove('hidden');
    }

    showAuthError(message) {
        this.authError.textContent = message;
        this.authError.classList.remove('hidden');
    }

    hideAuthError() {
        this.authError.classList.add('hidden');
    }

    async handleSearch() {
        const query = this.searchInput.value.trim();
        
        // Clear previous error
        this.hideError();
        
        // Validate input
        if (!query) {
            this.showError('Please enter a dish name to search for recipes');
            return;
        }

        // Show loading state
        this.showLoading();
        
        try {
            const recipes = await this.searchRecipes(query);
            this.displayResults(recipes, query);
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Sorry, there was an error searching for recipes. Please try again.');
            this.hideLoading();
        }
    }

    async searchRecipes(query) {
        const response = await fetch(`${this.apiBaseUrl}/search.php?s=${encodeURIComponent(query)}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data.meals || [];
    }

    async getRecipeDetails(id) {
        const response = await fetch(`${this.apiBaseUrl}/lookup.php?i=${id}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        return data.meals ? data.meals[0] : null;
    }

    displayResults(recipes, query) {
        this.hideLoading();
        
        if (recipes.length === 0) {
            this.showNoResults();
            return;
        }

        // Show results section
        this.hideAllSections();
        this.resultsSection.classList.remove('hidden');
        
        // Update results title
        this.resultsTitle.textContent = `Found ${recipes.length} recipe${recipes.length === 1 ? '' : 's'} for "${query}"`;
        
        // Clear previous results
        this.recipesGrid.innerHTML = '';
        
        // Create recipe cards
        recipes.forEach((recipe, index) => {
            const card = this.createRecipeCard(recipe);
            card.style.animationDelay = `${index * 0.1}s`;
            this.recipesGrid.appendChild(card);
        });
    }

    createRecipeCard(recipe) {
        const card = document.createElement('div');
        card.className = 'card card-glass rounded-lg shadow-md overflow-hidden cursor-pointer fade';
        
        // Get cuisine info
        const cuisine = recipe.strArea ? `${recipe.strArea} Cuisine` : 'International';
        const category = recipe.strCategory || 'Main Dish';
        
        card.innerHTML = `
            <div class="relative">
                <img 
                    src="${recipe.strMealThumb}" 
                    alt="${recipe.strMeal}"
                    class="w-full h-48 object-cover"
                    loading="lazy"
                >
                <div class="absolute top-3 right-3">
                    <span class="glass text-xs font-medium px-2 py-1 rounded-full text-white drop-shadow-md">
                        ${category}
                    </span>
                </div>
            </div>
            <div class="p-4">
                <h3 class="font-semibold text-lg text-white mb-2 line-clamp-2 drop-shadow-md">
                    ${recipe.strMeal}
                </h3>
                <p class="text-white/80 text-sm mb-3 drop-shadow-md">
                    ${cuisine}
                </p>
                <button class="w-full btn-glass hover:bg-blue-600/90 text-white py-2 px-4 rounded-lg transition-all duration-200 text-sm font-medium">
                    View Recipe
                </button>
            </div>
        `;
        
        // Add click event to show recipe details
        card.addEventListener('click', () => this.showRecipeDetails(recipe.idMeal));
        
        return card;
    }

    async showRecipeDetails(recipeId) {
        try {
            // Show loading in modal
            this.modalTitle.textContent = 'Loading...';
            this.modalContent.innerHTML = `
                <div class="text-center py-8">
                    <div class="spinner mx-auto mb-4"></div>
                    <p class="text-gray-700">Loading recipe details...</p>
                </div>
            `;
            this.showModal();
            
            const recipe = await this.getRecipeDetails(recipeId);
            if (recipe) {
                this.displayRecipeDetails(recipe);
            } else {
                this.modalContent.innerHTML = `
                    <div class="text-center py-8">
                        <p class="text-red-700">Error loading recipe details. Please try again.</p>
                    </div>
                `;
            }
        } catch (error) {
            console.error('Error loading recipe details:', error);
            this.modalContent.innerHTML = `
                <div class="text-center py-8">
                    <p class="text-red-700">Error loading recipe details. Please try again.</p>
                </div>
            `;
        }
    }

    displayRecipeDetails(recipe) {
        this.modalTitle.textContent = recipe.strMeal;
        
        // Get ingredients
        const ingredients = [];
        for (let i = 1; i <= 20; i++) {
            const ingredient = recipe[`strIngredient${i}`];
            const measure = recipe[`strMeasure${i}`];
            if (ingredient && ingredient.trim()) {
                ingredients.push(`${measure ? measure.trim() + ' ' : ''}${ingredient.trim()}`);
            }
        }
        
        this.modalContent.innerHTML = `
            <div class="grid lg:grid-cols-2 gap-6">
                <div>
                    <img 
                        src="${recipe.strMealThumb}" 
                        alt="${recipe.strMeal}"
                        class="w-full rounded-lg shadow-md"
                    >
                    <div class="mt-4 flex flex-wrap gap-2">
                        ${recipe.strCategory ? `<span class="glass text-blue-200 text-xs font-medium px-2.5 py-0.5 rounded">${recipe.strCategory}</span>` : ''}
                        ${recipe.strArea ? `<span class="glass text-green-200 text-xs font-medium px-2.5 py-0.5 rounded">${recipe.strArea}</span>` : ''}
                        ${recipe.strTags ? recipe.strTags.split(',').map(tag => 
                            `<span class="glass text-gray-200 text-xs font-medium px-2.5 py-0.5 rounded">${tag.trim()}</span>`
                        ).join('') : ''}
                    </div>
                </div>
                <div>
                    <h4 class="text-lg font-semibold text-gray-800 mb-3">Ingredients</h4>
                    <ul class="space-y-2 mb-6">
                        ${ingredients.map(ingredient => 
                            `<li class="flex items-center text-sm text-gray-800">
                                <span class="w-2 h-2 bg-blue-500 rounded-full mr-3 flex-shrink-0"></span>
                                ${ingredient}
                            </li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
            <div class="mt-6">
                <h4 class="text-lg font-semibold text-gray-800 mb-3">Instructions</h4>
                <div class="glass rounded-lg p-4">
                    <div class="prose prose-sm max-w-none text-gray-800 leading-relaxed">
                        ${this.formatInstructions(recipe.strInstructions)}
                    </div>
                </div>
            </div>
            ${recipe.strYoutube ? `
                <div class="mt-6">
                    <h4 class="text-lg font-semibold text-gray-800 mb-3">Video Tutorial</h4>
                    <a 
                        href="${recipe.strYoutube}" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        class="inline-flex items-center btn-glass bg-red-600/80 hover:bg-red-700/90 text-white px-4 py-2 rounded-lg transition-all duration-200"
                    >
                        <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"/>
                        </svg>
                        Watch on YouTube
                    </a>
                </div>
            ` : ''}
            ${recipe.strSource ? `
                <div class="mt-4">
                    <a 
                        href="${recipe.strSource}" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        class="inline-flex items-center text-blue-800 hover:text-blue-900 text-sm"
                    >
                        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
                        </svg>
                        View Original Recipe
                    </a>
                </div>
            ` : ''}
        `;
    }

    formatInstructions(instructions) {
        if (!instructions) return '';
        
        // Split by periods, newlines, or numbered steps
        const steps = instructions
            .split(/\.\s+|\n+|\d+\.\s*/)
            .filter(step => step.trim().length > 0)
            .map(step => step.trim());
            
        if (steps.length <= 1) {
            return instructions.replace(/\n/g, '<br>');
        }
        
        return steps
            .map((step, index) => `<p class="mb-3"><strong>Step ${index + 1}:</strong> ${step}${step.endsWith('.') ? '' : '.'}</p>`)
            .join('');
    }

    showLoading() {
        this.hideAllSections();
        this.loading.classList.remove('hidden');
    }

    hideLoading() {
        this.loading.classList.add('hidden');
    }

    showNoResults() {
        this.hideAllSections();
        this.noResults.classList.remove('hidden');
    }

    hideAllSections() {
        this.loading.classList.add('hidden');
        this.resultsSection.classList.add('hidden');
        this.noResults.classList.add('hidden');
        this.welcomeMessage.classList.add('hidden');
    }

    showError(message) {
        this.searchError.textContent = message;
        this.searchError.classList.remove('hidden');
        this.searchInput.classList.add('border-red-500', 'focus:ring-red-500', 'focus:border-red-500');
    }

    hideError() {
        this.searchError.classList.add('hidden');
        this.searchInput.classList.remove('border-red-500', 'focus:ring-red-500', 'focus:border-red-500');
    }

    showModal() {
        this.recipeModal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    hideModal() {
        this.recipeModal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RecipeFinder();
});