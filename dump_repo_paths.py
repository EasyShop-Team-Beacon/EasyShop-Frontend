import os

def list_repo_paths():
    # Files to completely exclude
    excluded_files = {"package.json", "package-lock.json"}
    # Folders to completely skip (standard defaults for safety)
    excluded_dirs = {".git", "node_modules"}
    
    output_filename = "repository_paths_Frontend.txt"
    
    print("Gathering repository paths...")
    with open(output_filename, "w", encoding="utf-8") as out_file:
        for root, dirs, files in os.walk("."):
            # Filter directories in-place to avoid traversing excluded ones
            dirs[:] = [d for d in dirs if d not in excluded_dirs]
            
            for file in files:
                if file in excluded_files or file.endswith(".env") or ".env." in file:
                    continue
                
                # Get and format the relative path
                rel_path = os.path.relpath(os.path.join(root, file), ".")
                out_file.write(rel_path + "\n")
                
    print(f"Done! All file paths written to {output_filename}")

if __name__ == "__main__":
    list_repo_paths()
