# Git worktree: work on several Jira tickets at once

A worktree is a second folder of the same repo, on its own branch. With one folder for each ticket, you can move between tickets without stashing or switching branches.

![Three kitchens, one for each ticket, above one shared library](images/git-worktree-kitchens.png)

[git-worktree-kitchens.html](git-worktree-kitchens.html) is a page you can click through. It also writes the commands for your own ticket names. On GitHub, open it, choose **Download raw file**, then open the download in a browser.

| In the picture | In Git |
| --- | --- |
| A kitchen | The folder for one ticket, on its own branch |
| The library below | The shared Git history |
| The shelf | `node_modules`, which each folder needs for itself |
| The serving window | The port the app runs on |
| The chef | You. `npm` works only in the folder you are in |

## One repo, several tickets

```sh
cd signature
git worktree add ../SIG-101 -b SIG-101 main
git worktree add ../SIG-102 -b SIG-102 main

cd ../SIG-102
npm install
npm run dev
```

## Four repos, one ticket

A worktree belongs to one repo, so make a folder for the ticket and add a worktree from each repo that it touches. Use the ticket name as the branch name in all of them.

```
work/
  api/  jobs/  web/  mobile/        the main folders
  PROJ-101/                         touches everything
    api/  jobs/  web/  mobile/
  PROJ-102/                         front end only
    web/  mobile/
```

Run these in the folder that holds the four repos:

```sh
# Touches all four
for repo in api jobs web mobile; do
  git -C $repo worktree add ../PROJ-101/$repo -b PROJ-101 main
done

# Front end only
for repo in web mobile; do
  git -C $repo worktree add ../PROJ-102/$repo -b PROJ-102 main
done
```

These are for a Mac or Linux terminal, or Git Bash on Windows. Change `main` if your team starts from another branch, such as `develop`. Each repo still has its own commits and its own pull request.

## When a ticket is done

```sh
for repo in api jobs web mobile; do
  git -C $repo worktree remove ../PROJ-101/$repo
done
```

## Good to know

- One branch cannot be open in two folders at the same time.
- Git refuses to remove a folder that has unsaved changes. The branch and its commits stay after you remove a folder.
- Files that Git ignores, such as `.env`, are not copied to a new worktree. Copy them yourself.
- In Signature, each `npm install` takes about 255 MB.
- Signature runs on port 5177, and a second copy moves to 5178 by itself. Read the address in the terminal, so you test the right ticket. Other projects may use other ports, or stop when the port is taken.
- `git worktree list` shows every folder and its branch.
