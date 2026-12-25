
greaterThanZero = (value) => {
  const _v = parseInt(value);
  return _v > 0 && !isNaN(_v);
};

cloudflareStateCheck = (value) => !['-', 'Healthy'].includes(value);

flaresolverrStateCheck = (value) => !['-', 'FlareSolverr is ready!'].includes(value);


// Map widget 'id' to field number and warning test
var warnWidgets = {
  'flaresolverr':   {'field': 0, 'check': flaresolverrStateCheck, 'observer': null },
  'cloudflare':   {'field': 0, 'check': cloudflareStateCheck, 'observer': null },
  'authentik':    {'field': 1, 'check': greaterThanZero, 'observer': null },
  'healthchecks': {'field': 1, 'check': greaterThanZero, 'observer': null },
  'scrutiny':     {'field': 1, 'check': greaterThanZero, 'observer': null },
  'overseerr':     {'field': 0, 'check': greaterThanZero, 'observer': null },
  'pbs':     {'field': 1, 'check': greaterThanZero, 'observer': null },
  'capacity':     {'field': 0, 'check': greaterThanZero, 'observer': null }

};

function allWarnWidgetsObserved() {
 for (const params of Object.values(warnWidgets)) {
    if (params.observer == null) {
      return false;
    }
  }
  return true;
}

function updateWidgetWarning(widget, check_fn) {
  if (check_fn(widget.children[0].textContent)) {
    if(!widget.classList.contains('warning-widget')){
      widget.classList.add('warning-widget');
    }
  } else {
    if(widget.classList.contains('warning-widget')){
      widget.classList.remove('warning-widget');
    }
  }
}

function createWidgetObservers() {
  const observer_config = {
    subtree: true,
    characterData: true
  };
  for (const [service_id, params] of Object.entries(warnWidgets)) {
    const serviceElement = document.getElementById(service_id);
    if (serviceElement && params.observer == null) {
      try {
        const widget = serviceElement.querySelector(".service-container").children[params.field];
        console.log(`Adding widget observer for: ${service_id}`);
        warnWidgets[service_id].observer = new MutationObserver(function (mutations) {
          mutations.forEach(function (mutation) {
            if (mutation.type === 'characterData') {
              updateWidgetWarning(widget, params.check);
            }
          });
        });
        warnWidgets[service_id].observer.observe(widget, observer_config);
        updateWidgetWarning(widget, params.check);
      } catch (error) {
        // Couldn't find widget elements yet...
        // Better luck next time :)
      }
    }
  }
}

// Attempt to create widget observers each time the DOM is updated, untill all widgets are observed
function handleDomNodeInserted() {
  createWidgetObservers();
  if (allWarnWidgetsObserved()) {
    console.log('All WarnWidgets connected');
    document.removeEventListener('DOMNodeInserted', handleDomNodeInserted);
  }
}

document.addEventListener('DOMNodeInserted', handleDomNodeInserted);
