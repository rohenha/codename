import { CreateForm } from "@/features/party/pages/create-form/create-form";
import { CanDeactivateFn } from "@angular/router";

export const unsavedChangesGuard: CanDeactivateFn<CreateForm> = (component) => {
  if (component.form.dirty) {
    return window.confirm('Vous avez des modifications non sauvegardées. Quitter quand même ?');
  }
  return true;
};
