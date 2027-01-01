import { createRoot } from "react-dom/client";
import "./index.css";
import i18n from "./i18n/config";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import "dayjs/locale/es";

import Root from "@/Root";
import { decodeOnLanguageChange } from "@/utils/decodeOnLanguageChange";

dayjs.extend(relativeTime);
dayjs.locale("es");
decodeOnLanguageChange(i18n);

createRoot(document.getElementById("root")!).render(<Root />);
