(() => {
  // node_modules/decanter/core/src/js/components/alert/alert.js
  var alertDismiss = document.querySelectorAll(".su-alert__dismiss-button");
  document.addEventListener("DOMContentLoaded", (event) => {
    Array.prototype.forEach.call(alertDismiss, (alrt) => {
      alrt.addEventListener("click", function(e) {
        e.target.closest(".su-alert").remove();
      }, false);
    });
  });

  // node_modules/decanter/core/src/js/components/accordion/accordion.js
  var accordions = document.querySelectorAll(".su-accordion");
  var titleButtons = document.querySelectorAll(".su-accordion__button");
  var expandButtons = document.querySelectorAll(".su-accordion__expand-all");
  var collapseButtons = document.querySelectorAll(".su-accordion__collapse-all");
  var isExpanded = (x) => x.getAttribute("aria-expanded") === "true";
  var setExpanded = (x, value) => x.setAttribute("aria-expanded", value);
  var setHidden = (x, value) => x.setAttribute("aria-hidden", value);
  document.addEventListener("DOMContentLoaded", (event) => {
    Array.prototype.forEach.call(accordions, (acc) => {
      acc.classList.remove("no-js");
    });
    Array.prototype.forEach.call(titleButtons, (btn) => {
      setExpanded(btn, "false");
      setHidden(btn.parentNode.nextElementSibling, "true");
    });
  });
  Array.prototype.forEach.call(titleButtons, (btn) => {
    btn.addEventListener("click", function(e) {
      if (!isExpanded(btn)) {
        setExpanded(btn, "true");
        setHidden(btn.parentNode.nextElementSibling, "false");
      } else {
        setExpanded(btn, "false");
        setHidden(btn.parentNode.nextElementSibling, "true");
      }
    }, false);
  });
  Array.prototype.forEach.call(expandButtons, (expandBtn) => {
    expandBtn.addEventListener("click", function(e) {
      const closestAccordion = expandBtn.closest(".su-accordion");
      const closestBtns = closestAccordion.querySelectorAll(".su-accordion__button");
      Array.prototype.forEach.call(closestBtns, (closestBtn) => {
        setExpanded(closestBtn, "true");
        setHidden(closestBtn.parentNode.nextElementSibling, "false");
      });
    }, false);
  });
  Array.prototype.forEach.call(collapseButtons, (collapseBtn) => {
    collapseBtn.addEventListener("click", function(e) {
      const closestAccordion = collapseBtn.closest(".su-accordion");
      const closestBtns = closestAccordion.querySelectorAll(".su-accordion__button");
      Array.prototype.forEach.call(closestBtns, (closestBtn) => {
        setExpanded(closestBtn, "false");
        setHidden(closestBtn.parentNode.nextElementSibling, "true");
      });
    }, false);
  });

  // src/js/behaviors/soe-theme.behavior.js
  (function(Drupal2) {
    Drupal2.behaviors.soeTheme = {
      // Attach Drupal Behavior.
      attach(context, settings) {
        (function($, once2) {
          $("figure", context).each(function() {
            const $iframeWithin = $("iframe", this);
            const iframeWidth = $iframeWithin.attr("width");
            if ($iframeWithin.length && (!iframeWidth || iframeWidth === "100%")) {
              $(this).css("width", "100%");
            }
          });
          const $title = $("h1", context);
          if ($title.length) {
            if (!$title.attr("id")) {
              $title.attr("id", "page-title");
            }
            $(".su-masthead .su-skipnav--content", context).attr("href", "#" + $title.attr("id"));
          } else {
            if (!$("#main-content", context).length) {
              $(".su-skipnav--content", context).attr("href", "#page-content");
            }
          }
          var $sn = $("#secondary-navigation", context).length;
          if (!$sn) {
            $(".su-skipnav--secondary", context).remove();
          }
          const $search = $(".su-masthead .su-site-search", context);
          if ($search.length) {
            const $clonedSearch = $search.clone();
            $clonedSearch.addClass("search-block-form");
            $clonedSearch.attr("id", "block-soe-theme-search-mobile");
            $clonedSearch.find("[id]").each((i, element) => {
              const idAttribute = $(element).attr("id");
              $clonedSearch.find(`[for="${idAttribute}"]`).attr("for", `${idAttribute}-mobile`);
              $(element).attr("id", `${idAttribute}-mobile`);
            });
            $clonedSearch.prependTo(".su-masthead .su-multi-menu > ul", context).wrap('<li class="su-mobile-site-search"></li>');
          }
          const $MenRegion = $(".region-menu", context);
          if ($MenRegion.children().length === 0) {
            $MenRegion.addClass("empty-menu");
          }
          const $utiltyBtn = $(".su-site-header-button", context);
          if ($utiltyBtn.length) {
            const $clonedutiltyBtn = $utiltyBtn.clone();
            $clonedutiltyBtn.appendTo(".su-brand-bar__container", context).wrap('<div class="su-mobile-utility-button"></div>');
          }
          const $utility = $(".su-site-header-links", context);
          if ($utility.length) {
            const $clonedUtility = $utility.clone();
            $clonedUtility.addClass("utility-navigation-mobile");
            $clonedUtility.insertBefore(".su-masthead .su-multi-menu > ul li:eq(1)", context).wrap('<li class="su-mobile-site-utility"></li>');
            var list = $("<ul class='stanford-basic-site-settings su-site-header-links utility-navigation-mobile'></ul>");
            $(".su-mobile-site-utility .su-site-header-links div").each(function() {
              list.append("<li>" + $(this).html() + "</li>");
            });
            $(".su-mobile-site-utility .su-site-header-links").first().replaceWith(list);
          }
          var localTab = $("#block-soe-theme-local-tasks", context);
          if (localTab.length) {
            $(".page-content", context).addClass("soe-theme--outline");
          }
          var userLogin = $(".page-user-login", context);
          if (userLogin) {
            $(".su-back-to-site", context).removeClass("hidden");
          }
          backToTop();
          $(window).scroll(backToTop);
          $(once2("back-to-top", "#back-to-top", context)).click((e) => {
            e.preventDefault();
            $("html, body").animate({ scrollTop: 0 }, "slow");
            $("#page-content").attr("tabIndex", "-1").focus();
          });
          function backToTop() {
            if ($(window).scrollTop() >= $(window).height() * 3) {
              $("#back-to-top").fadeIn();
            } else {
              $("#back-to-top").fadeOut();
            }
          }
          $(".topics__collapsable-menu", context).click(function() {
            $(this).toggleClass("show");
            if ($(this).siblings(".menu").css("display") !== "none") {
              $(this).attr("aria-expanded", "true");
            } else {
              $(this).attr("aria-expanded", "false");
            }
          });
          $(once2("faq-expand-all", ".ptype-stanford-faq", context)).each((index, faq) => {
            if ($(".accordion__title", faq).length < 2 || $(".ptype-stanford-faq", faq).length) {
              return;
            }
            const $button = $(
              '<button class="expand-collapse-button expand-all su-button--secondary"><span class="expand-collapse">Expand</span> All<span class="visually-hidden"> Items below.</span></button>'
            );
            $button.click(function() {
              $button.toggleClass("expand-all").toggleClass("collapse-all");
              const expanded = !$button.hasClass("expand-all");
              $("span", $button).text(expanded ? "Collapse" : "Expand");
              $(`.accordion__title[aria-expanded="${expanded ? "false" : "true"}"]`, faq).click();
            });
            const $headline = $(".su-faq-headline", faq);
            if ($headline.length) {
              $headline.append($('<div class="button-wrapper">').append($button));
            } else {
              $(faq).prepend($('<div class="button-wrapper clearfix">').append($button));
            }
          });
        })(jQuery, once);
      }
    };
  })(Drupal);

  // src/js/behaviors/soe-spotlight.behavior.js
  (function($, Drupal2) {
    Drupal2.behaviors.randomNodeImageBorder = {
      attach(context) {
        const colors = ["turquoise", "orange", "pink"];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        $(".node-page--stanford-news .su-news-spotlight-header .image .field-media-image", context).each(function() {
          if (!$(this).data("border-processed")) {
            $(this).addClass(`border-color--${randomColor}`).data("border-processed", true);
          }
        });
      }
    };
  })(jQuery, Drupal);
})();
