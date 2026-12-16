import 'i18next';
import type { defaultNamespace, resources } from './resources';

// Types translation keys from the English catalog, so an unknown key is a type error.
declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNamespace;
    resources: (typeof resources)['en'];
  }
}
