import * as rules from "../domain/tasks.js";
export function catalog(store, nextId) {
  return {
    list: (user, query) => store.all().filter(rules.visibleTo(user, query)),
    get: store.get,
    create: (user, input) => store.save(rules.register(nextId(), input, user)),
    remove: store.remove,
    change: (user, item, body) => {
      const outcome = rules.transition(user, item, body);
      if (outcome.value) store.save(outcome.value);
      return outcome;
    },
  };
}
