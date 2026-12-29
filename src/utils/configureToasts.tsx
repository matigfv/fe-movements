import { App, ConfigProvider } from "antd";

export function configureToasts() {
  ConfigProvider.config({
    holderRender: (dom) => (
      <App component={false} notification={{ stack: { threshold: 1 } }}>
        {dom}
      </App>
    ),
  });
}
