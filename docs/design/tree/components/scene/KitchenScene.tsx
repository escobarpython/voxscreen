import { kitchenMarkup } from "./kitchenMarkup";

/** Server component. Pass it as children, so the drawing stays out of the JavaScript bundle. */
export default function KitchenScene() {
  return <div dangerouslySetInnerHTML={{ __html: kitchenMarkup }} />;
}
