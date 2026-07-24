export {};

declare module 'obsidian' {
	interface PluginSettingTab {
		getSettingDefinitions?(): Array<{
			type: 'render';
			render: (containerEl: HTMLElement) => void;
		}>;
	}
}
