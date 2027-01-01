import { createRoot } from "react-dom/client";
import "./index.css";
import i18n from "./i18n/config";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

import Root from "@/Root";
import { decodeOnLanguageChange } from "@/utils/decodeOnLanguageChange";

dayjs.extend(relativeTime);
decodeOnLanguageChange(i18n);

createRoot(document.getElementById("root")!).render(<Root />);
