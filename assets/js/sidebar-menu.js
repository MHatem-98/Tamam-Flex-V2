(function ($) {
  // The Laravel layout renders the canonical sidebar on the server. Keep the
  // static HTML renderer opt-in so it cannot replace that menu after load.
  const sharedSidebar = document.getElementById("sidebar-menu");
  if (sharedSidebar && document.body.classList.contains("legacy-static-dashboard")) {
    const page = window.location.pathname.split("/").pop() || "index.html";
    const setup = ["index.html","workers.html","worker-details.html","add-worker.html","groups.html","add-group.html","contracts.html","add-contract.html","schedules.html","add-schedule.html","payment-terms.html","add-payment-term.html","payroll-cycles.html","add-payroll-cycle.html","roles.html","add-role.html","attendance-policies.html","add-attendance-policy.html","payroll-policies.html","add-payroll-policy.html"];
    const payroll = ["payroll-periods.html","add-payroll-period.html","payroll-calculation.html","payroll-details.html","payroll-employee-details.html","payroll-review.html","payroll-approval.html"];
    const active = (href, aliases = []) => [href, ...aliases].includes(page) ? "active" : "";
    sharedSidebar.innerHTML = `<ul class="sidebar-links" id="simple-bar"><li class="back-btn"><a href="index.html"><img class="img-fluid" src="assets/images/logo/logo-icon.png" alt="Tamam Flex"></a><div class="mobile-back text-end"><span>Back</span><i class="fa-solid fa-angle-right ps-2" aria-hidden="true"></i></div></li><li class="sidebar-main-title"><div><h6>Workspace</h6></div></li><li class="sidebar-list"><a class="sidebar-link sidebar-title ${setup.includes(page) ? "active" : ""}" href="javascript:void(0)"><i class="fa-solid fa-rocket stroke-icon" aria-hidden="true"></i><i class="fa-solid fa-rocket fill-icon" aria-hidden="true"></i><span>Setup</span></a><ul class="sidebar-submenu"><li><a class="${active("index.html")}" href="index.html">Dashboard</a></li><li><a class="${active("workers.html",["worker-details.html","add-worker.html"])}" href="workers.html">Workers</a></li><li><a class="${active("groups.html",["add-group.html"])}" href="groups.html">Work Groups</a></li><li><a class="${active("contracts.html",["add-contract.html"])}" href="contracts.html">Contracts</a></li><li><a class="${active("schedules.html",["add-schedule.html"])}" href="schedules.html">Work Schedules</a></li><li><a class="${active("payment-terms.html",["add-payment-term.html"])}" href="payment-terms.html">Payment Terms</a></li><li><a class="${active("payroll-cycles.html",["add-payroll-cycle.html"])}" href="payroll-cycles.html">Payroll Cycles</a></li><li><a class="${active("roles.html",["add-role.html"])}" href="roles.html">Roles</a></li></ul></li><li class="sidebar-list"><a class="sidebar-link sidebar-title ${payroll.includes(page) ? "active" : ""}" href="javascript:void(0)"><i class="fa-solid fa-money-check-dollar stroke-icon" aria-hidden="true"></i><i class="fa-solid fa-money-check-dollar fill-icon" aria-hidden="true"></i><span>Payroll</span></a><ul class="sidebar-submenu"><li><a class="${active("payroll-periods.html",["add-payroll-period.html"])}" href="payroll-periods.html">Payroll Periods</a></li><li><a class="${active("payroll-calculation.html")}" href="payroll-calculation.html">Payroll Calculation</a></li><li><a class="${active("payroll-details.html",["payroll-employee-details.html"])}" href="payroll-details.html">Payroll Details</a></li></ul></li><li class="sidebar-list"><a class="sidebar-link sidebar-title link-nav ${active("settings.html")}" href="settings.html" aria-label="Settings"><i class="fa-solid fa-gear stroke-icon" aria-hidden="true"></i><i class="fa-solid fa-gear fill-icon" aria-hidden="true"></i><span>Settings</span></a></li></ul><div class="right-arrow" id="right-arrow"><i class="fa-solid fa-arrow-right" aria-hidden="true"></i></div>`;
  }

  // Keep Tasks available in both the static and legacy-generated sidebars.
  if (sharedSidebar) {
    const workerLink = sharedSidebar.querySelector('.sidebar-submenu a[href="workers.html"]');
    if (workerLink && !sharedSidebar.querySelector('.sidebar-submenu a[href="present-absent.html"]')) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'present-absent.html';
      link.textContent = 'Attendance';
      item.appendChild(link);
      workerLink.parentElement.insertAdjacentElement('afterend', item);
    }
    if (window.location.pathname.split('/').pop() === 'present-absent.html') {
      const link = sharedSidebar.querySelector('.sidebar-submenu a[href="present-absent.html"]');
      if (link) { link.classList.add('active'); link.closest('.sidebar-submenu').previousElementSibling.classList.add('active'); }
    }
    const dashboardLink = sharedSidebar.querySelector('.sidebar-submenu a[href="index.html"]');
    if (dashboardLink && !sharedSidebar.querySelector('.sidebar-submenu a[href="projects.html"]')) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'projects.html';
      link.textContent = 'Projects';
      item.appendChild(link);
      dashboardLink.parentElement.insertAdjacentElement('afterend', item);
    }
    if (['projects.html', 'add-project.html', 'create-project.html', 'project-details.html'].includes(window.location.pathname.split('/').pop())) {
      const link = sharedSidebar.querySelector('.sidebar-submenu a[href="projects.html"]');
      if (link) {
        link.classList.add('active');
        link.closest('.sidebar-submenu').previousElementSibling.classList.add('active');
      }
    }
    const workers = sharedSidebar.querySelector('.sidebar-submenu a[href="workers.html"]');
    if (workers && !sharedSidebar.querySelector('.sidebar-submenu a[href="tasks.html"]')) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = 'tasks.html';
      link.textContent = 'Tasks';
      item.appendChild(link);
      workers.parentElement.insertAdjacentElement('afterend', item);
    }
    if (['tasks.html', 'add-task.html'].includes(window.location.pathname.split('/').pop())) {
      const link = sharedSidebar.querySelector('.sidebar-submenu a[href="tasks.html"]');
      if (link) {
        link.classList.add('active');
        link.closest('.sidebar-submenu').previousElementSibling.classList.add('active');
      }
    }
  }

  if (sharedSidebar) {
    const currentPath = decodeURIComponent(window.location.pathname).replace(/\/$/, '/index.html').toLowerCase();
    sharedSidebar.querySelectorAll('a[href]').forEach(link => {
      if (!link.getAttribute('href').includes('.html')) return;
      const isCurrent = decodeURIComponent(link.pathname).toLowerCase() === currentPath;
      link.classList.toggle('active', isCurrent);
      if (isCurrent) {
        link.setAttribute('aria-current', 'page');
        const submenu = link.closest('.sidebar-submenu');
        if (submenu && submenu.previousElementSibling) submenu.previousElementSibling.classList.add('active');
      } else link.removeAttribute('aria-current');
    });
  }

  $(".toggle-nav").click(function () {
    $("#sidebar-links .nav-menu").css("left", "0px");
  });
  $(".mobile-back").click(function () {
    $("#sidebar-links .nav-menu").css("left", "-410px");
  });
  $(".page-wrapper").attr(
    "class",
    "page-wrapper " + localStorage.getItem("page-wrapper")
  );
  if (localStorage.getItem("page-wrapper") === null) {
    $(".page-wrapper").addClass("compact-wrapper");
  }

  // left sidebar and vertical menu initialization
  if ($("#pageWrapper").hasClass("compact-wrapper")) {
    $(".sidebar-title").each(function () {
      const $title = $(this);
      const $submenu = $title.next(".sidebar-submenu");
      if ($submenu.length === 0) return;

      const isActive = $title.hasClass("active") || $submenu.find("a.active").length > 0;

      if (isActive) {
        $title.addClass("active");
        if ($title.find(".according-menu").length === 0) {
          $title.append('<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>');
        } else {
          $title.find(".according-menu").html('<i class="fa-solid fa-angle-down"></i>');
        }
        $submenu.show();
      } else {
        $title.removeClass("active");
        if ($title.find(".according-menu").length === 0) {
          $title.append('<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>');
        } else {
          $title.find(".according-menu").html('<i class="fa-solid fa-angle-right"></i>');
        }
        $submenu.hide();
      }
    });

    $(".sidebar-title").off("click").on("click", function (e) {
      const $this = $(this);
      const $submenu = $this.next(".sidebar-submenu");

      if ($submenu.length === 0) return;

      e.preventDefault();

      const isOpen = $submenu.is(":visible");

      // Close all other submenus
      $(".sidebar-title").not($this).removeClass("active")
        .find(".according-menu i").removeClass("fa-angle-down").addClass("fa-angle-right");
      $(".sidebar-submenu").not($submenu).slideUp("fast");

      if (isOpen) {
        $this.removeClass("active");
        $this.find(".according-menu i").removeClass("fa-angle-down").addClass("fa-angle-right");
        $submenu.slideUp("fast");
      } else {
        $this.addClass("active");
        $this.find(".according-menu i").removeClass("fa-angle-right").addClass("fa-angle-down");
        $submenu.slideDown("fast");
      }
    });
    $(".submenu-title").append(
      '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
    );
    $(".submenu-title").click(function () {
      $(".submenu-title")
        .removeClass("active")
        .find("div")
        .replaceWith(
          '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
        );
      $(".submenu-content").slideUp("normal");
      if ($(this).next().is(":hidden") == true) {
        $(this).addClass("active");
        $(this)
          .find("div")
          .replaceWith(
            '<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>'
          );
        $(this).next().slideDown("normal");
      } else {
        $(this)
          .find("div")
          .replaceWith(
            '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
          );
      }
    });
    $(".submenu-content").hide();
  } else if ($("#pageWrapper").hasClass("horizontal-wrapper")) {
    var smallSize = false,
      bigSize = false;
    const horizontalMenu = () => {
      var contentwidth = $(window).width();
      if (contentwidth <= 992 && !smallSize) {
        (smallSize = true), (bigSize = false);
        $("#pageWrapper")
          .removeClass("horizontal-wrapper")
          .addClass("compact-wrapper");
        $(".page-body-wrapper")
          .removeClass("horizontal-menu")
          .addClass("sidebar-icon");
        $(".submenu-title").append(
          '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
        );
        $(".submenu-title").click(function () {
          $(".submenu-title").removeClass("active");
          $(".submenu-title")
            .find("div")
            .replaceWith(
              '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
            );
          $(".submenu-content").slideUp("normal");
          if ($(this).next().is(":hidden") == true) {
            $(this).addClass("active");
            $(this)
              .find("div")
              .replaceWith(
                '<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>'
              );
            $(this).next().slideDown("normal");
          } else {
            $(this)
              .find("div")
              .replaceWith(
                '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
              );
          }
        });
        $(".submenu-content").hide();

        $(".sidebar-title").append(
          '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
        );
        $(".sidebar-title").click(function () {
          $(".sidebar-title").removeClass("active");
          $(".sidebar-title")
            .find("div")
            .replaceWith(
              '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
            );
          $(".sidebar-submenu, .menu-content").slideUp("normal");
          if ($(this).next().is(":hidden") == true) {
            $(this).addClass("active");
            $(this)
              .find("div")
              .replaceWith(
                '<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>'
              );
            $(this).next().slideDown("normal");
          } else {
            $(this)
              .find("div")
              .replaceWith(
                '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
              );
          }
        });
        $(".sidebar-submenu, .menu-content").hide();
      }
      if (contentwidth > 992 && !bigSize) {
        (smallSize = false), (bigSize = true);
        $("#pageWrapper")
          .removeClass("compact-wrapper")
          .addClass("horizontal-wrapper");
        $(".sidebar-title .according-menu").remove();
      }
    };
    horizontalMenu();
    addEventListener("resize", (event) => {
      horizontalMenu();
    });
  } else if ($("#pageWrapper").hasClass("compact-sidebar")) {
    var contentwidth = $(window).width();
    if (contentwidth > 992) {
      $('<div class="bg-overlay1"></div>').appendTo($("body"));
    }

    $(".sidebar-title").click(function () {
      $(".sidebar-title").removeClass("active");
      $(".bg-overlay1").removeClass("active");
      $(".sidebar-submenu").removeClass("close-submenu").slideUp("normal");
      $(".sidebar-submenu, .menu-content").slideUp("normal");
      $(".menu-content").slideUp("normal");

      if ($(this).next().is(":hidden") == true) {
        $(this).addClass("active");
        $(this).next().slideDown("normal");
        $(".bg-overlay1").addClass("active");

        $(".bg-overlay1").on("click", function () {
          $(".sidebar-submenu, .menu-content").slideUp("normal");
          $(this).removeClass("active");
        });
      }
      if (contentwidth < "992") {
        $(".bg-overlay").addClass("active");
      }
    });
    $(".sidebar-submenu, .menu-content").hide();
    $(".submenu-title").append(
      '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
    );
    $(".submenu-title").click(function () {
      $(".submenu-title")
        .removeClass("active")
        .find("div")
        .replaceWith(
          '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
        );
      $(".submenu-content").slideUp("normal");
      if ($(this).next().is(":hidden") == true) {
        $(this).addClass("active");
        $(this)
          .find("div")
          .replaceWith(
            '<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>'
          );
        $(this).next().slideDown("normal");
      } else {
        $(this)
          .find("div")
          .replaceWith(
            '<div class="according-menu"><i class="fa-solid fa-angle-right"></i></div>'
          );
      }
    });
    $(".submenu-content").hide();
  }

  // toggle sidebar
  $nav = $(".sidebar-wrapper");
  $header = $(".page-header");
  $toggle_nav_top = $(".toggle-sidebar");
  $toggle_nav_top.click(function () {
    $nav.toggleClass("close_icon");
    $header.toggleClass("close_icon");
    $(window).trigger("overlay");
  });

  $(window).on("overlay", function () {
    $bgOverlay = $(".bg-overlay");
    $isHidden = $nav.hasClass("close_icon");
    if ($(window).width() <= 991 && !$isHidden && $bgOverlay.length === 0) {
      $('<div class="bg-overlay active"></div>').appendTo($("body"));
    }

    if ($isHidden && $bgOverlay.length > 0) {
      $bgOverlay.remove();
    }
  });

  $(".sidebar-wrapper .back-btn").on("click", function (e) {
    $(".page-header").toggleClass("close_icon");
    $(".sidebar-wrapper").toggleClass("close_icon");
    $(window).trigger("overlay");
  });

  $("body").on("click", ".bg-overlay", function () {
    $header.addClass("close_icon");
    $nav.addClass("close_icon");
    $(this).remove();
  });

  $body_part_side = $(".body-part");
  $body_part_side.click(function () {
    $toggle_nav_top.attr("checked", false);
    $nav.addClass("close_icon");
    $header.addClass("close_icon");
  });

  //    responsive sidebar
  var $window = $(window);
  var widthwindow = $window.width();
  (function ($) {
    "use strict";
    if (widthwindow <= 991) {
      $toggle_nav_top.attr("checked", false);
      $nav.addClass("close_icon");
      $header.addClass("close_icon");
    }
  })(jQuery);
  $(window).resize(function () {
    var widthwindaw = $window.width();
    if (widthwindaw <= 991) {
      $toggle_nav_top.attr("checked", false);
      $nav.addClass("close_icon");
      $header.addClass("close_icon");
    } else {
      $toggle_nav_top.attr("checked", true);
      $nav.removeClass("close_icon");
      $header.removeClass("close_icon");
    }
  });

  // horizontal arrows
  var view = $("#sidebar-menu");
  var move = "500px";
  var leftsideLimit = -500;

  var getMenuWrapperSize = function () {
    return $(".sidebar-wrapper").innerWidth();
  };
  var menuWrapperSize = getMenuWrapperSize();

  if (menuWrapperSize >= "1660") {
    var sliderLimit = -3500; 
  } else if (menuWrapperSize >= "1440") {
    var sliderLimit = -3600; 
  } else {
    var sliderLimit = -4200;
  }

  $("#left-arrow").addClass("disabled");
  $("#right-arrow").click(function () {
    var currentPosition = parseInt(view.css("marginLeft"));
    if (currentPosition >= sliderLimit) {
      $("#left-arrow").removeClass("disabled");
      view.stop(false, true).animate(
        {
          marginLeft: "-=" + move,
        },
        {
          duration: 400,
        }
      );
      if (currentPosition == sliderLimit) {
        $(this).addClass("disabled");
        console.log("sliderLimit", sliderLimit);
      }
    }
  });

  $("#left-arrow").click(function () {
    var currentPosition = parseInt(view.css("marginLeft"));
    if (currentPosition < 0) {
      view.stop(false, true).animate(
        {
          marginLeft: "+=" + move,
        },
        {
          duration: 400,
        }
      );
      $("#right-arrow").removeClass("disabled");
      $("#left-arrow").removeClass("disabled");
      if (currentPosition >= leftsideLimit) {
        $(this).addClass("disabled");
      }
    }
  });

  // Page active (shared navigation provides its own current-page mapping).
  if ($("#pageWrapper").hasClass("compact-wrapper") && !sharedSidebar) {
    $(".sidebar-wrapper nav").find("a").removeClass("active");
    $(".sidebar-wrapper nav").find("li").removeClass("active");

    var current = window.location.pathname;
    $(".sidebar-wrapper nav ul li a").filter(function () {
      var link = $(this).attr("href");
      if (link) {
        if (current.indexOf(link) != -1) {
          $(this).parents().children("a").addClass("active");
          $(this).parents().parents().children("ul").css("display", "block");
          $(this).addClass("active");
          $(this)
            .parent()
            .parent()
            .parent()
            .children("a")
            .find("div")
            .replaceWith(
              '<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>'
            );
          $(this)
            .parent()
            .parent()
            .parent()
            .parent()
            .parent()
            .children("a")
            .find("div")
            .replaceWith(
              '<div class="according-menu"><i class="fa-solid fa-angle-down"></i></div>'
            );
          return false;
        }
      }
    });
  }

  if (sharedSidebar) {
    $(sharedSidebar).find(".sidebar-title.active").next(".sidebar-submenu").show();
  }

  $(".left-header .mega-menu .nav-link").on("click", function (event) {
    event.stopPropagation();
    $(this).parent().children(".mega-menu-container").toggleClass("show");
  });

  $(".left-header .level-menu .nav-link").on("click", function (event) {
    event.stopPropagation();
    $(this).parent().children(".header-level-menu").toggleClass("show");
  });

  $(document).click(function () {
    $(".mega-menu-container").removeClass("show");
    $(".header-level-menu").removeClass("show");
  });

  $(window).scroll(function () {
    var scroll = $(window).scrollTop();
    if (scroll >= 50) {
      $(".mega-menu-container").removeClass("show");
      $(".header-level-menu").removeClass("show");
    }
  });

  $(".left-header .level-menu .nav-link").click(function () {
    if ($(".mega-menu-container").hasClass("show")) {
      $(".mega-menu-container").removeClass("show");
    }
  });

  $(".left-header .mega-menu .nav-link").click(function () {
    if ($(".header-level-menu").hasClass("show")) {
      $(".header-level-menu").removeClass("show");
    }
  });

  $(document).ready(function () {
    $(".outside").click(function () {
      $(this).find(".menu-to-be-close").slideToggle("fast");
    });
  });
  $(document).on("click", function (event) {
    var $trigger = $(".outside");
    if ($trigger !== event.target && !$trigger.has(event.target).length) {
      $(".menu-to-be-close").slideUp("fast");
    }
  });

  $(".left-header .link-section > div").on("click", function (e) {
    if ($(window).width() <= 1199) {
      $(".left-header .link-section > div").removeClass("active");
      $(this).toggleClass("active");
      $(this).parent().children("ul").toggleClass("d-block").slideToggle();
    }
  });

  if ($(window).width() <= 1199) {
    $(".left-header .link-section").children("ul").css("display", "none");
    $(this).parent().children("ul").toggleClass("d-block").slideToggle();
  }

  // active link
  if (
    $(".simplebar-wrapper .simplebar-content-wrapper") &&
    $("#pageWrapper").hasClass("compact-wrapper")
  ) {
    $(".simplebar-wrapper .simplebar-content-wrapper").animate(
      {
        scrollTop:
          $(".simplebar-wrapper .simplebar-content-wrapper a.active").offset()
            .top - 400,
      },
      1000
    );
  }
})($);
