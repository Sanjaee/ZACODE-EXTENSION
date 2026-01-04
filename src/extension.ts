import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import simpleGit, { SimpleGit } from 'simple-git';

interface Repository {
    label: string;
    url: string;
    description: string;
}
const repositories: Repository[] = [
    {
        label: 'Flutter Template Login (FLUTTER-TEMPLATE-LOGIN)',
        url: 'https://github.com/Sanjaee/FLUTTER-TEMPLATE-LOGIN.git',
        description: 'Repository Flutter Template Login'
    },
    {
        label: 'Go Template Login (GO-TEMPLATE-LOGIN)',
        url: 'https://github.com/Sanjaee/GO-TEMPLATE-LOGIN.git',
        description: 'Repository Go Template Login'
    },
    {
        label: 'Next Template Login (NEXT-TEMPLATE-LOGIN)',
        url: 'https://github.com/Sanjaee/NEXT-TEMPLATE-LOGIN.git',
        description: 'Repository Next Template Login'
    },
    {
        label: 'Next Drizzle (MVC) Template Login',
        url: 'https://github.com/Sanjaee/NEXT-DRIZZEL-TEMPLATE-LOGIN.git',
        description: 'Repository Next Drizzle Template Login'
    }
];

export function activate(context: vscode.ExtensionContext) {
    console.log('Zacode Clone Extension is now active!');

    // Command untuk clone Flutter Template
    const flutterCommand = vscode.commands.registerCommand('sanjaee.cloneFlutter', async () => {
        await cloneSelectedRepo(repositories[0]);
    });

    // Command untuk clone Frontend Template
    const frontendCommand = vscode.commands.registerCommand('sanjaee.cloneFrontend', async () => {
        await cloneSelectedRepo(repositories[1]);
    });

    // Command untuk clone Backend Template
    const backendCommand = vscode.commands.registerCommand('sanjaee.cloneBackend', async () => {
        await cloneSelectedRepo(repositories[2]);
    });

    // Command untuk clone Next Drizzle Template
    const nextDrizzleCommand = vscode.commands.registerCommand('sanjaee.cloneNextDrizzle', async () => {
        await cloneSelectedRepo(repositories[3]);
    });

    context.subscriptions.push(flutterCommand, frontendCommand, backendCommand, nextDrizzleCommand);
}

async function cloneSelectedRepo(repo: Repository) {
    // Gunakan workspace folder jika ada, atau minta user pilih
    let targetFolder: string;
    
    if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
        // Clone langsung ke workspace folder (tidak membuat subfolder)
        targetFolder = vscode.workspace.workspaceFolders[0].uri.fsPath;
    } else {
        // Minta user untuk memilih folder tujuan
        const folderUri = await vscode.window.showOpenDialog({
            canSelectFiles: false,
            canSelectFolders: true,
            canSelectMany: false,
            openLabel: 'Pilih Folder Tujuan (Clone langsung ke folder ini)'
        });

        if (!folderUri || folderUri.length === 0) {
            vscode.window.showWarningMessage('Folder tujuan tidak dipilih');
            return;
        }

        targetFolder = folderUri[0].fsPath;
    }

    // Clone langsung ke target folder (tidak membuat subfolder)
    const clonePath = targetFolder;

    // Cek apakah folder sudah berisi file (bukan folder kosong)
    const folderContents = fs.readdirSync(clonePath);
    if (folderContents.length > 0) {
        const overwrite = await vscode.window.showWarningMessage(
            `Folder sudah berisi file. Apakah Anda ingin menghapus semua isi folder dan clone ulang?`,
            { modal: true },
            'Ya',
            'Tidak'
        );

        if (overwrite === 'Ya') {
            try {
                // Hapus semua file dan folder di dalam target folder
                for (const item of folderContents) {
                    const itemPath = path.join(clonePath, item);
                    const stat = fs.statSync(itemPath);
                    if (stat.isDirectory()) {
                        fs.rmSync(itemPath, { recursive: true, force: true });
                    } else {
                        fs.unlinkSync(itemPath);
                    }
                }
            } catch (error) {
                vscode.window.showErrorMessage(`Gagal menghapus isi folder: ${error}`);
                return;
            }
        } else {
            return;
        }
    }

    // Clone repository langsung ke folder target (dengan opsi --no-checkout untuk kontrol lebih baik)
    await cloneRepository(repo.url, clonePath, repo.label);
}

async function cloneRepository(repoUrl: string, targetPath: string, repoLabel: string) {
    const outputChannel = vscode.window.createOutputChannel('Zacode Clone');
    outputChannel.show();

    try {
        outputChannel.appendLine(`Memulai clone ${repoLabel}...`);
        outputChannel.appendLine(`URL: ${repoUrl}`);
        outputChannel.appendLine(`Target: ${targetPath}`);
        outputChannel.appendLine('');

        // Tampilkan progress
        await vscode.window.withProgress(
            {
                location: vscode.ProgressLocation.Notification,
                title: `Cloning ${repoLabel}`,
                cancellable: false
            },
            async (progress: vscode.Progress<{ message?: string; increment?: number }>) => {
                progress.report({ increment: 0, message: 'Menyiapkan...' });

                const git: SimpleGit = simpleGit();
                
                progress.report({ increment: 20, message: 'Mengunduh repository...' });
                
                // Clone ke temporary folder dulu
                const tempFolder = path.join(targetPath, '.temp-clone');
                await git.clone(repoUrl, tempFolder, ['--progress']);

                progress.report({ increment: 60, message: 'Memindahkan file...' });

                // Pindahkan semua isi dari temp folder ke target folder
                const tempContents = fs.readdirSync(tempFolder);
                for (const item of tempContents) {
                    const sourcePath = path.join(tempFolder, item);
                    const destPath = path.join(targetPath, item);
                    
                    // Skip .git folder jika sudah ada
                    if (item === '.git' && fs.existsSync(destPath)) {
                        continue;
                    }
                    
                    const stat = fs.statSync(sourcePath);
                    if (stat.isDirectory()) {
                        if (fs.existsSync(destPath)) {
                            fs.rmSync(destPath, { recursive: true, force: true });
                        }
                        fs.renameSync(sourcePath, destPath);
                    } else {
                        if (fs.existsSync(destPath)) {
                            fs.unlinkSync(destPath);
                        }
                        fs.renameSync(sourcePath, destPath);
                    }
                }

                progress.report({ increment: 80, message: 'Membersihkan...' });

                // Hapus temporary folder
                try {
                    fs.rmSync(tempFolder, { recursive: true, force: true });
                } catch (error) {
                    // Ignore error jika tidak bisa dihapus
                }

                progress.report({ increment: 90, message: 'Menyelesaikan...' });

                // Refresh workspace
                await vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');

                progress.report({ increment: 100, message: 'Selesai!' });
            }
        );

        outputChannel.appendLine('✓ Clone berhasil!');
        vscode.window.showInformationMessage(
            `Repository ${repoLabel} berhasil di-clone ke ${targetPath}`,
            'Refresh'
        ).then((selection: string | undefined) => {
            if (selection === 'Refresh') {
                vscode.commands.executeCommand('workbench.files.action.refreshFilesExplorer');
            }
        });

    } catch (error: any) {
        outputChannel.appendLine(`✗ Error: ${error.message}`);
        vscode.window.showErrorMessage(`Gagal clone repository: ${error.message}`);
    }
}

export function deactivate() {
    // Cleanup resources jika diperlukan
    // Extension akan otomatis di-cleanup oleh VS Code
}

