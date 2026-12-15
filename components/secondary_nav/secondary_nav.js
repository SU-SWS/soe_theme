(() => {
  // node_modules/decanter/core/src/js/core/core.js
  NodeList.prototype.forEach = NodeList.prototype.forEach || Array.prototype.forEach;

  // node_modules/decanter/core/src/js/components/secondary-nav/common/globals.js
  var secondaryNavClass = "su-secondary-nav";
  var secondaryNavs = document.querySelectorAll("." + secondaryNavClass);

  // node_modules/decanter/core/src/js/components/nav/ActivePath.js
  var ActivePath = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element The DOM object of the navigation menu.
     * @param {Mixed} item          The Navigation Class.
     * @param {Object} options      An optional object of meta information.
     */
    constructor(element, item, options = {}) {
      this.elem = element;
      this.item = item;
      this.itemActiveClass = options.itemActiveClass || "active";
      this.itemActiveTrailClass = options.itemActiveTrailClass || "active-trail";
      this.itemExpandedClass = options.itemExpandedClass || "expanded";
    }
    /**
     * Dynamically add an active path to the menu tree.
     *
     * Find all links with the current window's url and add the
     * options.itemActiveClass class to the LI element container all the way up
     * the menu tree back to the root.
     */
    setActivePath() {
      let path = window.location.pathname;
      let anchor = window.location.hash || "";
      let query = window.location.search || "";
      let currentItem = false;
      let finders = [
        this.elem.querySelector("a[href*='" + anchor + "']"),
        this.elem.querySelector("a[href*='" + query + "']"),
        this.elem.querySelector("a[href='" + path + query + anchor + "']"),
        this.elem.querySelector("a[href*='" + path + query + "']")
      ];
      finders.forEach(function(val) {
        if (!currentItem && val) {
          currentItem = val;
        }
      });
      if (!currentItem) {
        return;
      }
      while (currentItem) {
        if (currentItem.tagName === "LI") {
          currentItem.classList.add(this.itemActiveClass);
          break;
        }
        currentItem = currentItem.parentNode;
      }
    }
    /**
     * Expand all menus in the active path.
     *
     * After this.setActivePath() has been run or the itemActiveClass has been set
     * on all the appropriate menu items go through the nav and expand the
     * subNavItems that contain activeClass items.
     */
    expandActivePath() {
      let actives = this.elem.querySelectorAll("." + this.itemActiveClass);
      if (actives.length) {
        actives.forEach(
          (element) => {
            while (element) {
              if (element === this.elem) {
                break;
              }
              if (element.tagName === "LI") {
                element.classList.add(this.itemExpandedClass);
                element.classList.add(this.itemActiveTrailClass);
                if (typeof this.item.expandActivePathItem == "function") {
                  this.item.expandActivePathItem(element);
                }
              }
              element = element.parentNode;
            }
          }
        );
      }
    }
  };

  // node_modules/decanter/core/src/js/utilities/keyboard.js
  var isHome = (theKey) => theKey === "Home" || theKey === 122;
  var isEnd = (theKey) => theKey === "End" || theKey === 123;
  var isTab = (theKey) => theKey === "Tab" || theKey === 9;
  var isEsc = (theKey) => theKey === "Escape" || theKey === "Esc" || theKey === 27;
  var isSpace = (theKey) => theKey === " " || theKey === "Spacebar" || theKey === 32;
  var isEnter = (theKey) => theKey === "Enter" || theKey === 13;
  var isLeftArrow = (theKey) => theKey === "ArrowLeft" || theKey === "Left" || theKey === 37;
  var isRightArrow = (theKey) => theKey === "ArrowRight" || theKey === "Right" || theKey === 39;
  var isUpArrow = (theKey) => theKey === "ArrowUp" || theKey === "Up" || theKey === 38;
  var isDownArrow = (theKey) => theKey === "ArrowDown" || theKey === "Down" || theKey === 40;
  var normalizeKey = (theKey) => {
    const map = {
      home: isHome,
      end: isEnd,
      tab: isTab,
      escape: isEsc,
      space: isSpace,
      enter: isEnter,
      arrowLeft: isLeftArrow,
      arrowRight: isRightArrow,
      arrowUp: isUpArrow,
      arrowDown: isDownArrow
    };
    for (var entry of Object.entries(map)) {
      if (entry[1](theKey)) {
        return entry[0];
      }
    }
    return false;
  };

  // node_modules/decanter/core/src/js/components/nav/EventHandlerDispatch.js
  var EventHandlerDispatch = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element   The HTMLElement to bind listeners to.
     * @param {type}      handler   The Javascript Class instance with the
     *                                eventRegistry property.
     */
    constructor(element, handler) {
      this.elem = element;
      this.handler = handler;
      this.createEventListeners();
    }
    /**
     * Create new event listeners.
     */
    createEventListeners() {
      this.elem.addEventListener("keydown", this);
      this.elem.addEventListener("click", this);
      this.elem.addEventListener("preOpenSubnav", this);
      this.elem.addEventListener("postOpenSubnav", this);
    }
    /**
     * Handler for all events attached to an instance of this class.
     *
     * This method must exist when events are bound to an instance of a class
     * (vs a function). This method is called for all events bound to an
     * instance. It inspects the instance (this) for an appropriate handler
     * based on the event type. If found, it dispatches the event to the
     * appropriate handler.
     *
     * @param {Event} event - The triggering event.
     */
    handleEvent(event2) {
      event2 = event2 || window.event;
      const eventMethod = "on" + event2.type.charAt(0).toUpperCase() + event2.type.slice(1);
      const target = event2.target || event2.srcElement;
      if (eventMethod === "onKeydown") {
        this.onKeydown(event2, target);
      } else if (eventMethod === "onClick") {
        this.onClick(event2, target);
      } else {
        this.callEvent(eventMethod, event2, target);
      }
    }
    /**
     * Handler for keydown events.
     *
     * @param {KeyboardEvent} event - The keyboard event object.
     * @param {HTMLElement} target  - The HTML element target.
     */
    onKeydown(event2, target) {
      let theKey = event2.key || event2.keyCode;
      let normalized = normalizeKey(theKey);
      if (!normalized) {
        return;
      }
      let eventMethod = "onKeydown" + normalized.charAt(0).toUpperCase() + normalized.slice(1);
      this.callEvent(eventMethod, event2, target);
    }
    /**
     * Handler for click events.
     *
     * @param  {Event} event  A Javascript event.
     * @param  {HTMLElement} target The target of the event.
     */
    onClick(event2, target) {
      this.callEvent("onClick", event2, target);
    }
    /**
     * The event handler
     *
     * Initializes and executes an object to handle the Javascript Event as
     * defined by the handlers eventRegistry.
     *
     * @param  {String} eventMethod A string key for the eventRegistry;
     * @param  {Event} event        The Javascript event.
     * @param  {HTMLElement} target The DOM object that the event is triggered on.
     */
    callEvent(eventMethod, event2, target) {
      if (typeof this.handler.eventRegistry[eventMethod] === "function") {
        var eventObj = new this.handler.eventRegistry[eventMethod](this.handler, event2, target);
        eventObj.init();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/nav/ElementFetcher.js
  var ElementFetcher = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element   The DOM object to use.
     * @param {String} what           A named string.
     */
    constructor(element, what) {
      this.item = element;
      this.what = what;
    }
    /**
     * Attempt to retrieve an item.
     *
     * @return {Boolean|HTMLElement} An element or false if `what` is not found.
     */
    fetch() {
      try {
        switch (this.what) {
          case "first":
            return this.item.parentNode.firstElementChild.firstChild;
          case "last":
            return this.item.parentNode.lastElementChild.firstChild;
          case "firstElement":
            return this.item.parentNode.firstElementChild;
          case "lastElement":
            return this.item.parentNode.lastElementChild;
          case "next":
            return this.item.nextElementSibling.querySelector("a");
          case "prev":
            return this.item.previousElementSibling.querySelector("a");
          case "nextElement":
            return this.item.nextElementSibling;
          case "prevElement":
            return this.item.previousElementSibling;
          case "parentItem":
            var node = this.item.parentNode.parentNode;
            if (node.tagName === "NAV") {
              return false;
            }
            return node.querySelector("a");
          case "parentButton":
            return this.item.parentNode.parentNode.querySelector("button");
          case "parentNav":
            return this.item.parentNode.parentNode;
          case "parentNavLast":
            return this.item.parentNode.parentNode.parentNode.lastElementChild.querySelector("a");
          case "parentNavFirst":
            return this.item.parentNode.parentNode.parentNode.firstElementChild.querySelector("a");
          case "parentNavNext":
            return this.item.parentNode.parentNode.nextElementSibling;
          case "parentNavNextItem":
            return this.item.parentNode.parentNode.nextElementSibling.querySelector("a");
          case "parentNavPrev":
            return this.item.parentNode.parentNode.previousElementSibling;
          case "parentNavPrevItem":
            return this.item.parentNode.parentNode.previousElementSibling.querySelector("a");
          case "firstSubnavLink":
            return this.item.querySelector(":scope > ul li a");
          case "firstSubnavItem":
            return this.item.querySelector(":scope > ul li");
          case "subnav":
            return this.item.querySelector(":scope > ul");
          default:
            return false;
        }
      } catch (err) {
        return false;
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/EventAbstract.js
  var EventAbstract = class {
    /**
     * Initialize.
     *
     * @param {Object|Mixed} item The javascript object instance that this is bound to.
     * @param {KeyboardEvent|MouseEvent} event - The event object.
     * @param {HTMLElement} target  - The HTML element target.
     */
    constructor(item, event2, target) {
      this.item = item;
      this.elem = item.elem;
      this.masterNav = item.masterNav;
      this.parentNav = item.parentNav;
      this.target = target;
      this.event = event2;
    }
    /**
     * A validation shorcut that should pass before running exec().
     *
     * @return {Boolean} Wether or not the event target is what this instance is bound to.
     */
    isOnTarget() {
      if (this.target === this.elem) {
        return true;
      }
      return false;
    }
    /**
     * A validation method that should pass before running exec().
     *
     * @return {Boolean} Wether or not validation passes.
     */
    validate() {
      if (!this.isOnTarget()) {
        return false;
      }
      return true;
    }
    /**
     * Interface method.
     *
     * When evoking this abstract instance you should use this method as your
     * iterface for calling the action.
     */
    init() {
      if (this.validate()) {
        this.exec();
      }
    }
    /**
     * Shortcut function to find a DOM element.
     *
     * This is a helper function that uses a ElementFetcher instance to navigate
     * and traverse the DOM relative to the current context.
     *
     * @param  {String} what A keyword for what we are trying to find.
     * @param  {HTMLElement} context The relative starting location for the finder.
     * @return {Boolean|HTMLElement} False if not found or an HTMLElement.
     */
    getElement(what, context = this.elem.parentNode) {
      var fetcher = new ElementFetcher(context, what);
      return fetcher.fetch();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnEsc.js
  var OnEsc = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = false;
      if (this.item.getDepth() > 1) {
        this.event.stopPropagation();
        this.parentNav.closeSubNav();
        node = this.getElement("parentItem");
      } else {
        this.masterNav.closeAllSubNavs();
        node = this.getElement("first", this.item.parentNode);
      }
      if (node) {
        node.focus();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnSpace.js
  var OnSpace = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.stopPropagation();
      this.event.preventDefault();
      window.location = this.target.getAttribute("href");
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/SecondaryNavAbstract.js
  var SecondaryNavAbstract = class {
    /**
     * Nav Abstract Constructor class.
     *
     * @param {HTMLElement} element    The html element to use as the parent for the nav list.
     * @param {Object} options      An object with key value pairs of configuration options.
     */
    constructor(element, options = {}) {
      this.elem = element;
      var defaultOptions = {
        itemClass: "su-secondary-nav__item",
        itemExpandedClass: "su-secondary-nav__item--expanded",
        itemActiveClass: "su-secondary-nav__item--current",
        itemActiveTrailClass: "su-secondary-nav__item--active-trail",
        itemParentClass: "su-secondary-nav__item--parent",
        eventRegistry: {}
      };
      this.options = Object.assign(defaultOptions, options);
      this.elem.classList.remove("no-js");
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch(element, this);
      this.activePath = new ActivePath(element, this, this.options);
      this.activePath.setActivePath();
      this.navItems = [];
      this.subNavItems = [];
      this.parentItemSelector = ":scope > ul > ." + this.options.itemParentClass;
      this.navItemSelector = ":scope > ul > ." + this.options.itemClass + ":not(." + this.options.itemParentClass + ")";
    }
    /**
     * Add the additional state handling after the abstract option has run.
     *
     * @param  {HTMLElement} item The HTMLElement being acted upon.
     */
    expandActivePathItem(item) {
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onKeydownEscape: OnEsc,
        onKeydownSpace: OnSpace
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Kickoff method for generating single and multi-tier nav instances.
     */
    createSubNavItems() {
      var parentItems = this.elem.querySelectorAll(this.parentItemSelector);
      var leafItems = this.elem.querySelectorAll(this.navItemSelector);
      if (parentItems.length >= 1) {
        this.createParentItems(parentItems);
      }
      if (leafItems.length >= 1) {
        this.createNavItems(leafItems);
      }
    }
    /**
     * Recursive loop for creating nested navigation instances.
     *
     * @param  {NodeList} items A set of sibling parent menu items.
     * @param  {Number} depth The current depth of recursion.
     * @param  {Object|Mixed} parentMenu The instance of the parent menu.
     */
    createParentItems(items, depth = 1, parentMenu = null) {
      items.forEach(
        (item) => {
          var itemLink = item.querySelector("a");
          var parentItems = item.querySelectorAll(this.parentItemSelector);
          var leafItems = item.querySelectorAll(this.navItemSelector);
          var nextDepth = depth + 1;
          var parentNav = null;
          if (itemLink) {
            parentNav = this.newParentItem(itemLink, depth, parentMenu);
          }
          if (parentItems.length >= 1) {
            this.createParentItems(parentItems, nextDepth, parentNav);
          }
          if (leafItems.length >= 1) {
            this.createNavItems(leafItems, nextDepth, parentNav);
          }
        }
      );
    }
    /**
     * Recursive loop for creating single level navigation instances.
     *
     * @param  {NodeList} items A set of sibling parent menu items.
     * @param  {Number} depth The current depth of recursion.
     * @param  {Object|Mixed} parentMenu The instance of the parent menu.
     */
    createNavItems(items, depth = 1, parentMenu = null) {
      items.forEach(
        (item) => {
          var itemLink = item.querySelector("a");
          if (itemLink) {
            this.newNavItem(itemLink, depth, parentMenu);
          }
        }
      );
    }
    /**
     * Close all subNavItems in this Nav.
     */
    closeAllSubNavs() {
      this.subNavItems.forEach(
        (item, event2) => {
          item.closeSubNav();
        }
      );
    }
    /**
     * Close only this subnav.
     */
    closeSubNav() {
      this.closeAllSubNavs();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnHome.js
  var OnHome = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var node = this.getElement("first");
      if (node) {
        node.focus();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnArrowDown.js
  var OnArrowDown = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = this.getElement("next");
      if (node) {
        node.focus();
        return;
      }
      var eventHome = new OnHome(this.item, this.event, this.target);
      eventHome.init();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnEnd.js
  var OnEnd = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var node = this.getElement("last");
      if (node) {
        node.focus();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnArrowUp.js
  var OnArrowUp = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = this.getElement("prev");
      if (node) {
        node.focus();
        return;
      }
      var eventEnd = new OnEnd(this.item, this.event, this.target);
      eventEnd.init();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnArrowLeft.js
  var OnArrowLeft = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      if (this.item.getDepth() > 1) {
        this.nestedLeft();
      } else if (this.item.getDepth() === 1) {
        this.firstLevelLeft();
      }
    }
    /**
     * Action to take on a first level left key press.
     */
    firstLevelLeft() {
      var upevent = new OnArrowUp(this.item, this.event, this.target);
      upevent.init();
    }
    /**
     * Action to take on a nested level left key press
     */
    nestedLeft() {
      let node = this.getElement("parentItem") || this.getElement("parentNavLast");
      this.parentNav.closeSubNav();
      if (node) {
        node.focus();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnArrowRight.js
  var OnArrowRight = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      if (this.item.getDepth() > 1) {
        let node = this.getElement("parentNavNext");
        this.parentNav.closeSubNav();
        if (node) {
          node.querySelector("a").focus();
        } else {
          this.getElement("parentNavFirst").focus();
        }
      } else {
        var eventDown = new OnArrowDown(this.item, this.event, this.target);
        eventDown.init();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnEnter.js
  var OnEnter = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.stopPropagation();
      this.event.preventDefault();
      window.location = this.target.getAttribute("href");
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/events/OnTab.js
  var OnTab = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      const shifted = event.shiftKey;
      let node = null;
      let firstItem = this.masterNav.elem.querySelector("a");
      let lastItem = this.masterNav.elem.firstElementChild.lastElementChild.querySelector("li:last-child");
      if (shifted) {
        node = this.getElement("prev");
        if (this.target === firstItem) {
          this.masterNav.closeAllSubNavs();
          return;
        }
      } else {
        node = this.getElement("next");
        if (this.target.parentNode === lastItem) {
          this.masterNav.closeAllSubNavs();
          return;
        }
      }
      if (!node) {
        if (this.item.getDepth() > 1) {
          this.parentNav.closeSubNav();
        }
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/common/SecondaryNavItem.js
  var SecondaryNavItem = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element      The HTMLElement to bind to.
     * @param {Object|Mixed} masterNav   The top most navigation instance.
     * @param {Object|Mixed} parentNav   The parent nav instance if available.
     * @param {Object} options           An object of metadata.
     */
    constructor(element, masterNav, parentNav = null, options = {}) {
      this.elem = element;
      this.item = element.parentNode;
      this.masterNav = masterNav;
      this.parentNav = parentNav;
      this.depth = options.depth || 1;
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch(element, this);
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onKeydownHome: OnHome,
        onKeydownEnd: OnEnd,
        onKeydownTab: OnTab,
        onKeydownSpace: OnSpace,
        onKeydownEnter: OnEnter,
        onKeydownEscape: OnEsc,
        onKeydownArrowUp: OnArrowUp,
        onKeydownArrowRight: OnArrowRight,
        onKeydownArrowDown: OnArrowDown,
        onKeydownArrowLeft: OnArrowLeft
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Get the level of nesting for this nav.
     *
     * @return {Integer} The integer of depth starting at 1.
     */
    getDepth() {
      return this.depth;
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/accordion/events/OnClick.js
  var OnClick = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.stopPropagation();
      this.event.preventDefault();
      if (this.item.isExpanded()) {
        this.item.closeSubNav();
        this.elem.blur();
        this.elem.focus();
      } else {
        this.item.openSubNav();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/accordion/events/OnSpace.js
  var OnSpace2 = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var eventClick = new OnClick(this.item, this.event, this.target);
      eventClick.init();
      if (this.item.isExpanded()) {
        this.getElement("firstSubnavLink").focus();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/accordion/events/OnArrowRight.js
  var OnArrowRight2 = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      this.item.openSubNav();
      this.getElement("firstSubnavLink").focus();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/accordion/events/OnArrowLeft.js
  var OnArrowLeft2 = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var node = this.getElement("parentItem");
      this.parentNav.closeSubNav();
      if (node) {
        node.focus();
      } else {
        var otherLeft = new OnArrowLeft(this.item, this.event, this.target);
        otherLeft.init();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/accordion/SecondarySubNavAccordion.js
  var SecondarySubNavAccordion = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element     The container wrapper for the nav.
     * @param {Object|Mixed} masterNav  The top most level navigation.
     * @param {Object|Mixed} parentNav  The parent navigation instance if this
     *                                  instance is nested.
     * @param {Object} options          A meta object of information and options.
     */
    constructor(element, masterNav, parentNav = null, options = {}) {
      this.elem = element;
      this.item = element.parentNode;
      this.masterNav = masterNav;
      this.parentNav = parentNav;
      this.depth = options.depth || 1;
      this.options = Object.assign({
        itemExpandedClass: "su-secondary-nav__item--expanded"
      }, options);
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch(element, this);
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onClick: OnClick,
        onKeydownSpace: OnSpace2,
        onKeydownEnter: OnSpace2,
        onKeydownHome: OnHome,
        onKeydownEnd: OnEnd,
        onKeydownTab: OnTab,
        onKeydownEscape: OnEsc,
        onKeydownArrowUp: OnArrowUp,
        onKeydownArrowRight: OnArrowRight2,
        onKeydownArrowDown: OnArrowDown,
        onKeydownArrowLeft: OnArrowLeft2
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Is this expanded? Can only return TRUE if this is a subnav trigger.
     *
     * @return {Boolean}
     *  Wether or not the item is expanded.
     */
    isExpanded() {
      return this.elem.getAttribute("aria-expanded") === "true";
    }
    /**
     * Handles the opening of a sub-nav.
     *
     * If this is a subnav trigger, open the corresponding subnav.
     * Optionally force focus on the first element in the subnav
     * (for keyboard nav).
     */
    openSubNav() {
      this.elem.setAttribute("aria-expanded", "true");
      this.item.classList.add(this.options.itemExpandedClass);
    }
    /**
     * Handles the closing of a subnav.
     *
     * If this is a subnav trigger or an item in a subnav, close the
     * corresponding subnav. Optionally force focus on the trigger.
     */
    closeSubNav() {
      this.elem.setAttribute("aria-expanded", "false");
      this.item.classList.remove(this.options.itemExpandedClass);
    }
    /**
     * Get the level of nesting for this nav.
     *
     * @return {Integer} The integer of depth starting at 1.
     */
    getDepth() {
      return this.depth;
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/accordion/SecondaryNavAccordion.js
  var SecondaryNavAccordion = class extends SecondaryNavAbstract {
    /**
     * Initialize.
     *
     * @param {HTMLElement} elem  The outermost wrapper for the Navigation.
     * @param {Object} options    An object of metadata.
     */
    constructor(elem, options = {}) {
      super(elem, options);
      this.createSubNavItems();
      this.activePath.expandActivePath();
    }
    /**
     * Add the additional state handling after the abstract option has run.
     *
     * @param  {HTMLElement} item The HTMLElement being acted upon.
     */
    expandActivePathItem(item) {
      item.firstElementChild.setAttribute("aria-expanded", "true");
    }
    /**
     * Function for creating a new nested navigation item.
     *
     * @param  {HTMLElement} item     The HTMLElement to attach a new subnav to.
     * @param  {Integer} depth        The level of nesting. (starts at 1)
     * @param  {Object|Mixed} parent  The parent subnav instance.
     *
     * @return {SecondarySubNavAccordion} A brand new instance.
     */
    newParentItem(item, depth, parent) {
      var opts = this.options;
      opts.depth = depth;
      var nav = new SecondarySubNavAccordion(
        item,
        this,
        parent,
        opts
      );
      this.subNavItems.push(nav);
      return nav;
    }
    /**
     * Function for creating a new single tier navigation item.
     *
     * @param  {HTMLElement} item     The HTMLElement to attach a new subnav to.
     * @param  {Integer} depth        The level of nesting. (starts at 1)
     * @param  {Object|Mixed} parent  The parent subnav instance.
     *
     * @return {SecondaryNavItem} A brand new instance.
     */
    newNavItem(item, depth, parent) {
      var opts = this.options;
      opts.depth = depth;
      var nav = new SecondaryNavItem(
        item,
        this,
        parent,
        opts
      );
      this.navItems.push(nav);
      return nav;
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/secondary-nav-accordion.js
  document.addEventListener("DOMContentLoaded", (event2) => {
    secondaryNavs.forEach((nav, index) => {
      if (nav.className.match(/su-secondary-nav--accordion/)) {
        new SecondaryNavAccordion(nav);
      }
    });
  });

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/SubNavToggleClick.js
  var SubNavToggleClick = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      if (this.parentNav.isExpanded()) {
        this.parentNav.closeSubNav();
        this.elem.blur();
        this.elem.focus();
      } else {
        this.parentNav.openSubNav();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/SubNavToggleSpace.js
  var SubNavToggleSpace = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var eventClick = new SubNavToggleClick(this.item, this.event, this.target);
      eventClick.init();
      if (this.parentNav.isExpanded()) {
        var node = this.getElement("firstSubnavLink");
        if (node) {
          node.focus();
        }
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/SubNavToggleArrowDown.js
  var SubNavToggleArrowDown = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      if (this.parentNav.isExpanded()) {
        event.stopPropagation();
        event.preventDefault();
        this.getElement("firstSubnavLink").focus();
      } else {
        var node = this.getElement("next") || this.getElement("parentNavNext") || this.getElement("last");
        if (node) {
          node.focus();
        }
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/SubNavToggleArrowLeft.js
  var SubNavToggleArrowLeft = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      event.stopPropagation();
      event.preventDefault();
      this.parentNav.elem.focus();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/SubNavToggleArrowUp.js
  var SubNavToggleArrowUp = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      if (this.parentNav.isExpanded()) {
        event.stopPropagation();
        event.preventDefault();
        this.parentNav.closeSubNav();
        this.getElement("parentItem").focus();
      } else {
        var node = this.getElement("prev") || this.getElement("parentNavPrev") || this.getElement("first");
        if (node) {
          node.focus();
        }
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/SubNavToggle.js
  var SubNavToggle = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element   The element to bind to.
     * @param {Object|Mixed} item     The parent nav instance.
     * @param {Object} options        Mixed meta information.
     */
    constructor(element, item, options) {
      this.parentNav = item;
      this.masterNav = item.masterNav;
      this.toggle = element;
      this.elem = element;
      this.options = options;
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch(element, this);
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onClick: SubNavToggleClick,
        onKeydownSpace: SubNavToggleSpace,
        onKeydownEnter: SubNavToggleSpace,
        onKeydownHome: OnHome,
        onKeydownEnd: OnEnd,
        onKeydownEscape: OnEsc,
        onKeydownArrowUp: SubNavToggleArrowUp,
        onKeydownArrowRight: SubNavToggleSpace,
        onKeydownArrowDown: SubNavToggleArrowDown,
        onKeydownArrowLeft: SubNavToggleArrowLeft
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/OnTab.js
  var OnTab2 = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      const shifted = event.shiftKey;
      if (!shifted) {
        if (!this.getElement("nextElement") && this.item.getDepth() === 1) {
          this.masterNav.closeAllSubNavs();
        }
        return;
      }
      let node = this.getElement("prev");
      if (!node) {
        this.parentNav.closeSubNav();
      }
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/events/OnArrowRight.js
  var OnArrowRight3 = class extends EventAbstract {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.item.toggleElement.focus();
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/SecondarySubNavButtons.js
  var SecondarySubNavButtons = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element     The container wrapper for the nav.
     * @param {Object|Mixed} masterNav  The top most level navigation.
     * @param {Object|Mixed} parentNav  The parent navigation instance if this
     *                                  instance is nested.
     * @param {Object} options          A meta object of information and options.
     */
    constructor(element, masterNav, parentNav = null, options = {}) {
      this.elem = element;
      this.item = element.parentNode;
      this.masterNav = masterNav;
      this.parentNav = parentNav;
      this.depth = options.depth || 1;
      this.options = Object.assign({
        itemExpandedClass: "su-secondary-nav__item--expanded",
        toggleClass: "su-nav-toggle",
        toggleLabel: "expand menu",
        subNavToggleText: "+"
      }, options);
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch(element, this);
      this.toggleElement = this.createToggleButton();
      this.item.insertBefore(this.toggleElement, this.item.querySelector("ul"));
      this.toggle = new SubNavToggle(this.toggleElement, this, options);
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onKeydownSpace: OnSpace,
        onKeydownEnter: OnSpace,
        onKeydownHome: OnHome,
        onKeydownEnd: OnEnd,
        onKeydownTab: OnTab2,
        onKeydownEscape: OnEsc,
        onKeydownArrowUp: OnArrowUp,
        onKeydownArrowRight: OnArrowRight3,
        onKeydownArrowDown: OnArrowDown,
        onKeydownArrowLeft: OnArrowLeft
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Create and a button for the expand/collapse actions.
     *
     * @return {HTMLElement} The button toggle.
     */
    createToggleButton() {
      let element = document.createElement("button");
      let label = document.createTextNode(this.options.toggleText);
      let id = "toggle-" + Math.random().toString(36).substr(2, 9);
      element.setAttribute("class", this.options.toggleClass);
      element.setAttribute("aria-expanded", "false");
      element.setAttribute("aria-label", this.options.toggleLabel);
      element.setAttribute("id", id);
      element.appendChild(label);
      return element;
    }
    /**
     * Is this expanded? Can only return TRUE if this is a subnav trigger.
     *
     * @return {Boolean}
     *  Wether or not the item is expanded.
     */
    isExpanded() {
      return this.toggleElement.getAttribute("aria-expanded") === "true";
    }
    /**
     * Handles the opening of a sub-nav.
     *
     * If this is a subnav trigger, open the corresponding subnav.
     * Optionally force focus on the first element in the subnav
     * (for keyboard nav).
     */
    openSubNav() {
      this.toggleElement.setAttribute("aria-expanded", true);
      this.item.classList.add(this.options.itemExpandedClass);
    }
    /**
     * Handles the closing of a subnav.
     *
     * If this is a subnav trigger or an item in a subnav, close the
     * corresponding subnav. Optionally force focus on the trigger.
     */
    closeSubNav() {
      this.toggleElement.setAttribute("aria-expanded", false);
      this.item.classList.remove(this.options.itemExpandedClass);
    }
    /**
     * Get the level of nesting for this nav.
     *
     * @return {Integer} The integer of depth starting at 1.
     */
    getDepth() {
      return this.depth;
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/buttons/SecondaryNavButtons.js
  var SecondaryNavButtons = class extends SecondaryNavAbstract {
    /**
     * Initialize.
     *
     * @param {HTMLElement} elem  The outermost wrapper for the Navigation.
     * @param {Object} options    An object of metadata.
     */
    constructor(elem, options = {}) {
      options = Object.assign({
        itemExpandedClass: "su-secondary-nav__item--expanded",
        toggleClass: "su-nav-toggle",
        toggleLabel: "expand menu",
        subNavToggleText: "+"
      }, options);
      super(elem, options);
      this.createSubNavItems();
      this.activePath.expandActivePath();
    }
    /**
     * Add the additional state handling after the abstract option has run.
     *
     * @param  {HTMLElement} item The HTMLElement being acted upon.
     */
    expandActivePathItem(item) {
      var node = item.querySelector("." + this.options.toggleClass);
      if (node) {
        node.setAttribute("aria-expanded", "true");
      }
    }
    /**
     * Function for creating a new nested navigation item.
     *
     * @param  {HTMLElement} item     The HTMLElement to attach a new subnav to.
     * @param  {Integer} depth        The level of nesting. (starts at 1)
     * @param  {Object|Mixed} parent  The parent subnav instance.
     *
     * @return {SecondarySubNavButtons} A brand new instance.
     */
    newParentItem(item, depth, parent) {
      var nav = new SecondarySubNavButtons(
        item,
        this,
        parent,
        {
          itemExpandedClass: this.options.itemExpandedClass,
          depth
        }
      );
      this.subNavItems.push(nav);
      return nav;
    }
    /**
     * Function for creating a new single tier navigation item.
     *
     * @param  {HTMLElement} item     The HTMLElement to attach a new subnav to.
     * @param  {Integer} depth        The level of nesting. (starts at 1)
     * @param  {Object|Mixed} parent  The parent subnav instance.
     *
     * @return {SecondaryNavItem} A brand new instance.
     */
    newNavItem(item, depth, parent) {
      var nav = new SecondaryNavItem(
        item,
        this,
        parent,
        { depth }
      );
      this.navItems.push(nav);
      return nav;
    }
  };

  // node_modules/decanter/core/src/js/components/secondary-nav/secondary-nav-buttons.js
  document.addEventListener("DOMContentLoaded", (event2) => {
    secondaryNavs.forEach((nav, index) => {
      if (nav.className.match(/su-secondary-nav--buttons/)) {
        new SecondaryNavButtons(nav);
      }
    });
  });

  // src/js/lib/nav/ActivePath.js
  var ActivePath2 = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element The DOM object of the navigation menu.
     * @param {Mixed} item          The Navigation Class.
     * @param {Object} options      An optional object of meta information.
     */
    constructor(element, item, options = {}) {
      this.elem = element;
      this.item = item;
      this.itemActiveClass = options.itemActiveClass || "active";
      this.itemActiveTrailClass = options.itemActiveTrailClass || "active-trail";
      this.itemExpandedClass = options.itemExpandedClass || "expanded";
    }
    /**
     * Dynamically add an active path to the menu tree.
     *
     * Find all links with the current window's url and add the
     * options.itemActiveClass class to the LI element container all the way up
     * the menu tree back to the root.
     */
    setActivePath() {
      let path = window.location.pathname;
      let anchor = window.location.hash || "";
      let query = window.location.search || "";
      let currentItem = false;
      let finders = [
        this.elem.querySelector("a[href*='" + anchor + "']"),
        this.elem.querySelector("a[href*='" + query + "']"),
        this.elem.querySelector("a[href='" + path + query + anchor + "']"),
        this.elem.querySelector("a[href*='" + path + query + "']")
      ];
      finders.forEach(function(val) {
        if (!currentItem && val) {
          currentItem = val;
        }
      });
      if (!currentItem) {
        return;
      }
      while (currentItem) {
        if (currentItem.tagName === "LI") {
          currentItem.classList.add(this.itemActiveClass);
          break;
        }
        currentItem = currentItem.parentNode;
      }
    }
    /**
     * Set active trail.
     *
     * After this.setActivePath() has been run or the itemActiveClass has been set
     * on all the appropriate menu items go through the nav and set the trail on
     * subNavItems that contain activeClass items.
     */
    setActiveTrail() {
      let actives = this.elem.querySelectorAll("." + this.itemActiveClass);
      if (actives.length) {
        actives.forEach(
          (element) => {
            while (element) {
              if (element === this.elem) {
                break;
              }
              if (element.tagName === "LI") {
                element.classList.add(this.itemActiveTrailClass);
                if (typeof this.item.setActiveTrialItem == "function") {
                  this.item.setActiveTrialItem(element);
                }
              }
              element = element.parentNode;
            }
          }
        );
      }
    }
    /**
     * Expand all menus in the active path.
     *
     * After this.setActivePath() has been run or the itemActiveClass has been set
     * on all the appropriate menu items go through the nav and expand the
     * subNavItems that contain activeClass items.
     */
    expandActivePath() {
      let actives = this.elem.querySelectorAll("." + this.itemActiveClass);
      if (actives.length) {
        actives.forEach(
          (element) => {
            while (element) {
              if (element === this.elem) {
                break;
              }
              if (element.tagName === "LI") {
                element.classList.add(this.itemExpandedClass);
                if (typeof this.item.expandActivePathItem == "function") {
                  this.item.expandActivePathItem(element);
                }
              }
              element = element.parentNode;
            }
          }
        );
      }
    }
  };

  // src/js/utilities/keyboard.js
  var isHome2 = (theKey) => theKey === "Home" || theKey === 122;
  var isEnd2 = (theKey) => theKey === "End" || theKey === 123;
  var isTab2 = (theKey) => theKey === "Tab" || theKey === 9;
  var isEsc2 = (theKey) => theKey === "Escape" || theKey === "Esc" || theKey === 27;
  var isSpace2 = (theKey) => theKey === " " || theKey === "Spacebar" || theKey === 32;
  var isEnter2 = (theKey) => theKey === "Enter" || theKey === 13;
  var isLeftArrow2 = (theKey) => theKey === "ArrowLeft" || theKey === "Left" || theKey === 37;
  var isRightArrow2 = (theKey) => theKey === "ArrowRight" || theKey === "Right" || theKey === 39;
  var isUpArrow2 = (theKey) => theKey === "ArrowUp" || theKey === "Up" || theKey === 38;
  var isDownArrow2 = (theKey) => theKey === "ArrowDown" || theKey === "Down" || theKey === 40;
  var normalizeKey2 = (theKey) => {
    const map = {
      home: isHome2,
      end: isEnd2,
      tab: isTab2,
      escape: isEsc2,
      space: isSpace2,
      enter: isEnter2,
      arrowLeft: isLeftArrow2,
      arrowRight: isRightArrow2,
      arrowUp: isUpArrow2,
      arrowDown: isDownArrow2
    };
    for (var entry of Object.entries(map)) {
      if (entry[1](theKey)) {
        return entry[0];
      }
    }
    return false;
  };

  // src/js/polyfills/createEvent.js
  var createEvent = (eventName, data) => {
    if (typeof eventName !== "string" || eventName.length <= 0) {
      return null;
    }
    if (typeof Event == "function") {
      return new Event(eventName, data);
    } else {
      let ev = document.createEvent("UIEvent");
      ev.initEvent(eventName, true, true, data);
      return ev;
    }
  };

  // src/js/lib/nav/EventHandlerDispatch.js
  var EventHandlerDispatch2 = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element   The HTMLElement to bind listeners to.
     * @param {[type]}      handler   The Javascript Class instance with the
     *                                eventRegistry property.
     */
    constructor(element, handler) {
      this.elem = element;
      this.handler = handler;
      this.createEventListeners();
    }
    /**
     * Create new event listeners.
     */
    createEventListeners() {
      this.elem.addEventListener("keydown", this);
      this.elem.addEventListener("click", this);
      this.elem.addEventListener("preOpenSubnav", this);
      this.elem.addEventListener("postOpenSubnav", this);
      this.elem.addEventListener("preCloseSubnav", this);
      this.elem.addEventListener("postCloseSubnav", this);
    }
    /**
     * Handler for all events attached to an instance of this class.
     *
     * This method must exist when events are bound to an instance of a class
     * (vs a function). This method is called for all events bound to an
     * instance. It inspects the instance (this) for an appropriate handler
     * based on the event type. If found, it dispatches the event to the
     * appropriate handler.
     *
     * @param {Event} event - The triggering event.
     */
    handleEvent(event2) {
      event2 = event2 || window.event;
      const eventMethod = "on" + event2.type.charAt(0).toUpperCase() + event2.type.slice(1);
      const target = event2.target || event2.srcElement;
      if (eventMethod === "onKeydown") {
        this.onKeydown(event2, target);
      } else if (eventMethod === "onClick") {
        this.onClick(event2, target);
      } else {
        this.callEvent(eventMethod, event2, target);
      }
    }
    /**
     * Handler for keydown events.
     *
     * @param {KeyboardEvent} event - The keyboard event object.
     * @param {HTMLElement} target  - The HTML element target.
     */
    onKeydown(event2, target) {
      let theKey = event2.key || event2.keyCode;
      let normalized = normalizeKey2(theKey);
      if (!normalized) {
        return;
      }
      let eventMethod = "onKeydown" + normalized.charAt(0).toUpperCase() + normalized.slice(1);
      this.callEvent(eventMethod, event2, target);
    }
    /**
     * Handler for click events.
     *
     * @param  {Event} event  A Javascript event.
     * @param  {HTMLElement} target The target of the event.
     */
    onClick(event2, target) {
      this.callEvent("onClick", event2, target);
    }
    /**
     * The event handler
     *
     * Initializes and executes an object to handle the Javascript Event as
     * defined by the handlers eventRegistry.
     *
     * @param  {String} eventMethod A string key for the eventRegistry;
     * @param  {Event} event        The Javascript event.
     * @param  {HTMLElement} target The DOM object that the event is triggered on.
     */
    callEvent(eventMethod, event2, target) {
      if (this.handler.elem) {
        var dynamicEvent = createEvent(eventMethod, { bubbles: true, data: { item: this.handler } });
        this.handler.elem.dispatchEvent(dynamicEvent);
      }
      if (typeof this.handler.eventRegistry[eventMethod] === "function") {
        var eventObj = new this.handler.eventRegistry[eventMethod](this.handler, event2, target);
        eventObj.init();
      }
    }
  };

  // src/js/lib/nav/ElementFetcher.js
  var ElementFetcher2 = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element   The DOM object to use.
     * @param {String} what           A named string.
     */
    constructor(element, what) {
      this.item = element;
      this.what = what;
    }
    /**
     * Attempt to retrieve an item.
     *
     * @return {Boolean|HTMLElement} An element or false if `what` is not found.
     */
    fetch() {
      try {
        switch (this.what) {
          case "first":
            return this.item.parentNode.firstElementChild.firstChild;
          case "last":
            return this.item.parentNode.lastElementChild.firstChild;
          case "firstElement":
            return this.item.parentNode.firstElementChild;
          case "lastElement":
            return this.item.parentNode.lastElementChild;
          case "lastToggle":
            return this.item.parentNode.lastElementChild.querySelector(":scope .su-nav-toggle");
          case "next":
            return this.item.nextElementSibling.querySelector(":scope a");
          case "prev":
            return this.item.previousElementSibling.querySelector(":scope a");
          case "nextElement":
            return this.item.nextElementSibling;
          case "prevElement":
            return this.item.previousElementSibling;
          case "prevToggle":
            return this.item.previousElementSibling.querySelector(":scope .su-nav-toggle");
          case "prevElementSiblingSubnavLast":
            return this.item.previousElementSibling.querySelector(":scope > ul li a:last-child");
          case "parentItem":
            var node = this.item.parentNode.parentNode;
            if (node.tagName === "NAV") {
              return false;
            }
            return node.querySelector("a");
          case "parentButton":
            return this.item.parentNode.parentNode.querySelector("button");
          case "parentNav":
            return this.item.parentNode.parentNode;
          case "parentNavLast":
            return this.item.parentNode.parentNode.parentNode.lastElementChild.querySelector("a");
          case "parentNavFirst":
            return this.item.parentNode.parentNode.parentNode.firstElementChild.querySelector("a");
          case "parentNavNext":
            return this.item.parentNode.parentNode.nextElementSibling;
          case "parentNavNextItem":
            return this.item.parentNode.parentNode.nextElementSibling.querySelector("a");
          case "parentNavPrev":
            return this.item.parentNode.parentNode.previousElementSibling;
          case "parentNavPrevItem":
            return this.item.parentNode.parentNode.previousElementSibling.querySelector("a");
          case "firstSubnavLink":
            return this.item.querySelector(":scope > ul li a");
          case "firstSubnavItem":
            return this.item.querySelector(":scope > ul li");
          case "subnav":
            return this.item.querySelector(":scope > ul");
          default:
            return false;
        }
      } catch (err) {
        return false;
      }
    }
  };

  // src/js/lib/secondary-nav/common/events/EventAbstract.js
  var EventAbstract2 = class {
    /**
     * Initialize.
     *
     * @param {Object|Mixed} item The javascript object instance that this is bound to.
     * @param {KeyboardEvent|MouseEvent} event - The event object.
     * @param {HTMLElement} target  - The HTML element target.
     */
    constructor(item, event2, target) {
      this.item = item;
      this.elem = item.elem;
      this.masterNav = item.masterNav;
      this.parentNav = item.parentNav;
      this.target = target;
      this.event = event2;
    }
    /**
     * A validation shorcut that should pass before running exec().
     *
     * @return {Boolean} Wether or not the event target is what this instance is bound to.
     */
    isOnTarget() {
      if (this.target === this.elem) {
        return true;
      }
      return false;
    }
    /**
     * A validation method that should pass before running exec().
     *
     * @return {Boolean} Wether or not validation passes.
     */
    validate() {
      if (!this.isOnTarget()) {
        return false;
      }
      return true;
    }
    /**
     * Interface method.
     *
     * When evoking this abstract instance you should use this method as your
     * iterface for calling the action.
     */
    init() {
      if (this.validate()) {
        this.exec();
      }
    }
    /**
     * Shortcut function to find a DOM element.
     *
     * This is a helper function that uses a ElementFetcher instance to navigate
     * and traverse the DOM relative to the current context.
     *
     * @param  {String} what A keyword for what we are trying to find.
     * @param  {HTMLElement} context The relative starting location for the finder.
     * @return {Boolean|HTMLElement} False if not found or an HTMLElement.
     */
    getElement(what, context = this.elem.parentNode) {
      var fetcher = new ElementFetcher2(context, what);
      return fetcher.fetch();
    }
    /**
     * Check the screen width to determine if mobile or not.
     * @return {Boolean} [description]
     */
    isDesktop() {
      if (window.innerWidth >= 992) {
        return true;
      }
      return false;
    }
  };

  // src/js/lib/secondary-nav/common/events/OnEsc.js
  var OnEsc2 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = false;
      if (this.parentNav.getDepth() > 2) {
        this.event.stopPropagation();
        this.parentNav.closeSubNav();
        node = this.getElement("parentItem").parentElement.getElementsByTagName("button")[0];
      } else {
        if (this.isDesktop()) {
          this.masterNav.closeAllSubNavs();
          node = this.elem;
        } else {
          var closeAllEvent = createEvent("closeAllMobileNavs", { bubbles: true, data: this.item });
          this.elem.dispatchEvent(closeAllEvent);
        }
      }
      if (node) {
        node.focus();
      }
    }
  };

  // src/js/lib/secondary-nav/common/events/OnSpace.js
  var OnSpace3 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.stopPropagation();
      this.event.preventDefault();
      window.location = this.target.getAttribute("href");
    }
  };

  // src/js/lib/secondary-nav/common/SecondaryNavAbstract.js
  var SecondaryNavAbstract2 = class {
    /**
     * Nav Abstract Constructor class.
     *
     * @param {HTMLElement} element    The html element to use as the parent for the nav list.
     * @param {Object} options      An object with key value pairs of configuration options.
     */
    constructor(element, options = {}) {
      this.elem = element;
      var defaultOptions = {
        itemClass: "su-secondary-nav__item",
        itemExpandedClass: "su-secondary-nav__item--expanded",
        itemActiveClass: "su-secondary-nav__item--current",
        itemActiveTrailClass: "su-secondary-nav__item--active-trail",
        itemParentClass: "su-secondary-nav__item--parent",
        eventRegistry: {},
        activeTrail: true,
        expand: true
      };
      this.options = Object.assign(defaultOptions, options);
      this.elem.classList.remove("no-js");
      if (!this.elem.getAttribute("id")) {
        this.id = "su-nav-id-" + Math.random().toString(36).substr(2, 9);
        this.elem.setAttribute("id", this.id);
      }
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch2(element, this);
      if (this.options.activeTrail) {
        this.activePath = new ActivePath2(element, this, this.options);
        this.activePath.setActivePath();
        this.activePath.setActiveTrail();
      }
      this.navItems = [];
      this.subNavItems = [];
      this.parentItemSelector = ":scope > ul > ." + this.options.itemParentClass;
      this.navItemSelector = ":scope > ul > ." + this.options.itemClass + ":not(." + this.options.itemParentClass + ")";
    }
    /**
     * Add the additional state handling after the abstract option has run.
     *
     * @param  {HTMLElement} item The HTMLElement being acted upon.
     */
    expandActivePathItem(item) {
    }
    /**
     * Add anything additional after the abstract option has run.
     *
     * @param  {HTMLElement} item The HTMLElement being acted upon.
     */
    setActivePathItem(item) {
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onKeydownEscape: OnEsc2,
        onKeydownSpace: OnSpace3
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Kickoff method for generating single and multi-tier nav instances.
     */
    createSubNavItems() {
      var parentItems = this.elem.querySelectorAll(this.parentItemSelector);
      var leafItems = this.elem.querySelectorAll(this.navItemSelector);
      if (parentItems.length >= 1) {
        this.createParentItems(parentItems);
      }
      if (leafItems.length >= 1) {
        this.createNavItems(leafItems);
      }
    }
    /**
     * Recursive loop for creating nested navigation instances.
     *
     * @param  {NodeList} items A set of sibling parent menu items.
     * @param  {Number} depth The current depth of recursion.
     * @param  {Object|Mixed} parentMenu The instance of the parent menu.
     */
    createParentItems(items, depth = 1, parentMenu = null) {
      items.forEach(
        (item) => {
          var itemLink = item.querySelector("a");
          var parentItems = item.querySelectorAll(this.parentItemSelector);
          var leafItems = item.querySelectorAll(this.navItemSelector);
          var nextDepth = depth + 1;
          var parentNav = null;
          if (itemLink) {
            parentNav = this.newParentItem(itemLink, depth, parentMenu);
          }
          if (parentItems.length >= 1) {
            this.createParentItems(parentItems, nextDepth, parentNav);
          }
          if (leafItems.length >= 1) {
            this.createNavItems(leafItems, nextDepth, parentNav);
          }
        }
      );
    }
    /**
     * Recursive loop for creating single level navigation instances.
     *
     * @param  {NodeList} items A set of sibling parent menu items.
     * @param  {Number} depth The current depth of recursion.
     * @param  {Object|Mixed} parentMenu The instance of the parent menu.
     */
    createNavItems(items, depth = 1, parentMenu = null) {
      items.forEach(
        (item) => {
          var itemLink = item.querySelector("a");
          if (itemLink) {
            this.newNavItem(itemLink, depth, parentMenu);
          }
        }
      );
    }
    /**
     * Close all subNavItems in this Nav.
     */
    closeAllSubNavs() {
      this.subNavItems.forEach(
        (item, event2) => {
          item.closeSubNav();
        }
      );
    }
    /**
     * Close only this subnav.
     */
    closeSubNav() {
      this.closeAllSubNavs();
    }
  };

  // src/js/lib/secondary-nav/common/events/OnHome.js
  var OnHome2 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var node = this.getElement("first");
      if (node) {
        node.focus();
      }
    }
  };

  // src/js/lib/secondary-nav/common/events/OnArrowDown.js
  var OnArrowDown2 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = this.getElement("next");
      if (node) {
        node.focus();
        return;
      }
      var eventHome = new OnHome2(this.item, this.event, this.target);
      eventHome.init();
    }
  };

  // src/js/lib/secondary-nav/common/events/OnEnd.js
  var OnEnd2 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      var node = this.getElement("last");
      if (node) {
        node.focus();
      }
    }
  };

  // src/js/lib/secondary-nav/common/events/OnArrowUp.js
  var OnArrowUp2 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = this.getElement("prev");
      if (node) {
        node.focus();
        return;
      }
      node = this.getElement("prevElementSiblingSubnavLast");
      if (node) {
        node.focus();
        return;
      }
      var eventEnd = new OnEnd2(this.item, this.event, this.target);
      eventEnd.init();
    }
  };

  // src/js/lib/secondary-nav/common/events/OnArrowLeft.js
  var OnArrowLeft3 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      if (this.item.getDepth() > 1) {
        this.nestedLeft();
      } else if (this.item.getDepth() === 1) {
        this.firstLevelLeft();
      }
    }
    /**
     * Action to take on a first level left key press.
     */
    firstLevelLeft() {
      var upevent = new OnArrowUp2(this.item, this.event, this.target);
      upevent.init();
    }
    /**
     * Action to take on a nested level left key press
     */
    nestedLeft() {
      let node = this.getElement("parentItem") || this.getElement("parentNavLast");
      if (node) {
        node.focus();
      }
    }
  };

  // src/js/lib/secondary-nav/common/events/OnArrowRight.js
  var OnArrowRight4 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      if (this.item.getDepth() > 1) {
        let node = this.getElement("parentNavNext");
        if (node) {
          node.querySelector("a").focus();
        } else {
          this.getElement("parentNavFirst").focus();
        }
      } else {
        var eventDown = new OnArrowDown2(this.item, this.event, this.target);
        eventDown.init();
      }
    }
  };

  // src/js/lib/secondary-nav/common/events/OnEnter.js
  var OnEnter2 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.stopPropagation();
      this.event.preventDefault();
      window.location = this.target.getAttribute("href");
    }
  };

  // src/js/lib/secondary-nav/common/events/OnTab.js
  var OnTab3 = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      const shifted = event.shiftKey;
      let firstItem = false;
      let lastItem = false;
      try {
        firstItem = this.masterNav.elem.querySelector("a");
      } catch (err) {
        firstItem = this.masterNav.elem.firstElementChild;
      }
      try {
        lastItem = this.masterNav.elem.querySelector(":scope > ul > li:last-child");
      } catch (err) {
        lastItem = this.masterNav.elem.lastElementChild.lastElementChild;
      }
      if (shifted) {
        if (this.target === firstItem) {
          this.masterNav.closeAllSubNavs();
          return;
        }
      } else {
        if (this.target.parentNode === lastItem) {
          this.masterNav.closeAllSubNavs();
          return;
        }
      }
    }
  };

  // src/js/lib/secondary-nav/common/SecondaryNavItem.js
  var SecondaryNavItem2 = class {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element      The HTMLElement to bind to.
     * @param {Object|Mixed} masterNav   The top most navigation instance.
     * @param {Object|Mixed} parentNav   The parent nav instance if available.
     * @param {Object} options           An object of metadata.
     */
    constructor(element, masterNav, parentNav = null, options = {}) {
      this.elem = element;
      this.item = element.parentNode;
      this.masterNav = masterNav;
      this.parentNav = parentNav;
      this.depth = options.depth || 1;
      this.eventRegistry = this.createEventRegistry(options);
      this.dispatch = new EventHandlerDispatch2(element, this);
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = {
        onKeydownHome: OnHome2,
        onKeydownEnd: OnEnd2,
        onKeydownTab: OnTab3,
        onKeydownSpace: OnSpace3,
        onKeydownEnter: OnEnter2,
        onKeydownEscape: OnEsc2,
        onKeydownArrowUp: OnArrowUp2,
        onKeydownArrowRight: OnArrowRight4,
        onKeydownArrowDown: OnArrowDown2,
        onKeydownArrowLeft: OnArrowLeft3
      };
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Get the level of nesting for this nav.
     *
     * @return {Integer} The integer of depth starting at 1.
     */
    getDepth() {
      return this.depth;
    }
  };

  // src/js/lib/secondary-nav/static/events/OnArrowUpSubNav.js
  var OnArrowUpSubNav = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = this.getElement("prevElement");
      if (node) {
        var links = node.querySelectorAll(":scope a");
        links[links.length - 1].focus();
        return;
      }
      node = this.getElement("parentItem");
      if (node) {
        node.focus();
        return;
      }
      var eventEnd = new OnEnd2(this.item, this.event, this.target);
      eventEnd.init();
    }
  };

  // src/js/lib/secondary-nav/static/events/OnArrowDownSubNav.js
  var OnArrowDownSubNav = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      this.event.preventDefault();
      let node = this.getElement("firstSubnavLink");
      if (node) {
        node.focus();
        return;
      }
      node = this.getElement("next");
      if (node) {
        node.focus();
        return;
      }
      var above = this.elem.parentNode;
      while (above.tagName !== "NAV") {
        try {
          node = above.nextElementSibling.querySelector(":scope a:last-child");
        } catch (err) {
        }
        if (node) {
          break;
        }
        above = above.parentNode;
      }
      if (node) {
        node.focus();
        return;
      }
      above.querySelector(":scope a").focus();
    }
  };

  // src/js/lib/secondary-nav/static/events/OnArrowRightSubNav.js
  var OnArrowRightSubNav = class extends EventAbstract2 {
    /**
     * Execute the action to the event.
     */
    exec() {
      let node = this.getElement("next");
      if (node) {
        node.focus();
        return;
      }
      var eventDown = new OnArrowDownSubNav(this.item, this.event, this.target);
      eventDown.exec();
    }
  };

  // src/js/lib/secondary-nav/static/SecondarySubNavItemStatic.js
  var SecondarySubNavItem = class extends SecondaryNavItem2 {
    /**
     * Initialize.
     *
     * @param {HTMLElement} element      The HTMLElement to bind to.
     * @param {Object|Mixed} masterNav   The top most navigation instance.
     * @param {Object|Mixed} parentNav   The parent nav instance if available.
     * @param {Object} options           An object of metadata.
     */
    constructor(element, masterNav, parentNav = null, options = {}) {
      super(element, masterNav, parentNav, options);
    }
    /**
     * Creates an event registry for handling types of events.
     *
     * This registry is used by the EventHandlerDispatch class to bind and
     * execute the events in the created property key.
     *
     * @param  {Object} options Options to merge in with the defaults.
     *
     * @return {Object} A key/value registry of events and handlers.
     */
    createEventRegistry(options) {
      var registryDefaults = super.createEventRegistry(options);
      registryDefaults["onKeydownArrowUp"] = OnArrowUpSubNav;
      registryDefaults["onKeydownArrowRight"] = OnArrowRightSubNav;
      registryDefaults["onKeydownArrowDown"] = OnArrowDownSubNav;
      return Object.assign(registryDefaults, options.eventRegistry);
    }
    /**
     * Close all SubNavs.
     *
     * Please override this method in your class.
     */
    closeAllSubNavs() {
      return;
    }
    /**
     * Close this SubNav.
     *
     * Please override this method in your class.
     */
    closeSubNav() {
      return;
    }
  };

  // src/js/lib/secondary-nav/static/SecondaryNavStatic.js
  var SecondaryNavStatic = class extends SecondaryNavAbstract2 {
    /**
     * Initialize.
     *
     * @param {HTMLElement} elem  The outermost wrapper for the Navigation.
     * @param {Object} options    An object of metadata.
     */
    constructor(elem, options = {}) {
      super(elem, options);
      this.createSubNavItems();
    }
    /**
     * Function for creating a new nested navigation item.
     *
     * @param  {HTMLElement} item     The HTMLElement to attach a new subnav to.
     * @param  {Integer} depth        The level of nesting. (starts at 1)
     * @param  {Object|Mixed} parent  The parent subnav instance.
     *
     * @return {SecondarySubNavButtons} A brand new instance.
     */
    newParentItem(item, depth, parent) {
      var opts = Object.assign(this.options, {
        itemExpandedClass: this.options.itemExpandedClass,
        depth
      });
      var nav = new SecondarySubNavItem(
        item,
        this,
        parent,
        opts
      );
      this.subNavItems.push(nav);
      return nav;
    }
    /**
     * Function for creating a new single tier navigation item.
     *
     * @param  {HTMLElement} item     The HTMLElement to attach a new subnav to.
     * @param  {Integer} depth        The level of nesting. (starts at 1)
     * @param  {Object|Mixed} parent  The parent subnav instance.
     *
     * @return {SecondaryNavItem} A brand new instance.
     */
    newNavItem(item, depth, parent) {
      var myEvents = {
        onKeydownArrowDown: OnArrowDownSubNav,
        onKeydownArrowUp: OnArrowUpSubNav,
        onKeydownArrowRight: OnArrowRightSubNav
      };
      var opts = {
        eventRegistry: myEvents,
        depth
      };
      var nav = new SecondaryNavItem2(
        item,
        this,
        parent,
        opts
      );
      this.navItems.push(nav);
      return nav;
    }
  };

  // src/js/lib/secondary-nav/secondary-nav-static.js
  document.addEventListener("DOMContentLoaded", (event2) => {
    var secondaryNavs2 = document.querySelectorAll(".su-secondary-nav");
    secondaryNavs2.forEach((nav, index) => {
      if (nav.className.match(/su-secondary-nav--static/)) {
        var options = {
          expand: false,
          activeTrail: false
        };
        new SecondaryNavStatic(nav, options);
      }
    });
  });
})();
