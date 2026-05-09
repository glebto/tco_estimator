import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Home } from "./screens/Home";
import { CalculationView } from "./screens/CalculationView";
import { CalculationForm } from "./screens/CalculationForm";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "calculation/:id", Component: CalculationView },
      { path: "calculation/:id/edit", Component: CalculationForm },
      { path: "new", Component: CalculationForm },
    ],
  },
]);
