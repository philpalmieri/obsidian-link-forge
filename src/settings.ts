import { App, PluginSettingTab, Setting, normalizePath } from 'obsidian';
import LinkForgePlugin from './main';

export interface LinkForgeSettings {
	enabled: boolean;
	watchedFolders: string[];
	shortenLinksAfterCreation: boolean;
}

export const DEFAULT_SETTINGS: LinkForgeSettings = {
	enabled: true,
	watchedFolders: [],
	shortenLinksAfterCreation: true,
};

type SettingDefinitions = ReturnType<NonNullable<PluginSettingTab['getSettingDefinitions']>>;

export class LinkForgeSettingTab extends PluginSettingTab {
	plugin: LinkForgePlugin;

	constructor(app: App, plugin: LinkForgePlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	getSettingDefinitions(): SettingDefinitions {
		return [{
			type: 'render',
			render: (containerEl: HTMLElement) => {
				this.renderSettings(containerEl);
			},
		}];
	}

	display(): void {
		this.renderSettings(this.containerEl);
	}

	private renderSettings(containerEl: HTMLElement): void {
		containerEl.empty();

		new Setting(containerEl)
			.setName('Enabled')
			.setDesc('Global toggle for auto-creating linked files.')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.enabled)
				.onChange(async (value) => {
					this.plugin.settings.enabled = value;
					await this.plugin.saveSettings();
				}));

		const watchedFoldersSetting = new Setting(containerEl)
			.setName('Watched folders')
			.setDesc('Only auto-create files for links targeting these folders (comma-separated). Leave empty to watch all folders.')
			.addText(text => text
				.setPlaceholder('E.g. People/, projects/')
				.setValue(this.plugin.settings.watchedFolders.join(', '))
				.onChange(async (value) => {
					this.plugin.settings.watchedFolders = value
						.split(',')
						.map(s => normalizePath(s.trim()))
						.filter(s => s.length > 0);
					await this.plugin.saveSettings();
				}));
		watchedFoldersSetting.descEl.createEl('br');
		watchedFoldersSetting.descEl.createEl('small', {
			text: 'Use folder prefixes to limit auto-creation to specific parts of your vault.',
			cls: 'setting-item-description',
		});

		new Setting(containerEl)
			.setName('Shorten links after creation')
			.setDesc('Rewrite full-path wikilinks to shortest unique name after the file is created (e.g. [[people/name]] → [[name]]).')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.shortenLinksAfterCreation)
				.onChange(async (value) => {
					this.plugin.settings.shortenLinksAfterCreation = value;
					await this.plugin.saveSettings();
				}));
	}
}
