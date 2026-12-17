import { App, ConfigProvider } from "antd";

// From the second notification on they collapse into a pile that expands on hover.
// The static `notification` API renders outside the React tree, hence holderRender.
export function configureToasts() {
  ConfigProvider.config({
    holderRender: (dom) => (
      <App component={false} notification={{ stack: { threshold: 1 } }}>
        {dom}
      </App>
    ),
  });
}
