import os
import fnmatch

def generate_repo_summary(output_filename="repository_summary_frontend.txt"):
    # Files/directories to exclude
    exclude_patterns = [
        'package.json', 
        'package-lock.json', 
        '.env', 
        '.env.*', 
        '.git', 
        'node_modules'
    ]
    
    current_dir = os.getcwd()
    
    with open(output_filename, 'w', encoding='utf-8') as outfile:
        outfile.write(f"REPOSITORY SUMMARY\n")
        outfile.write(f"Base Directory: {current_dir}\n")
        outfile.write("="*80 + "\n\n")
        
        for root, dirs, files in os.walk(current_dir):
            # Prune directories we want to exclude (like node_modules or .git)
            dirs[:] = [d for d in dirs if not any(fnmatch.fnmatch(d, p) for p in exclude_patterns)]
            
            for file in files:
                # Check if the file matches any exclusion pattern
                if any(fnmatch.fnmatch(file, p) for p in exclude_patterns):
                    continue
                    
                file_path = os.path.join(root, file)
                relative_path = os.path.relpath(file_path, current_dir)
                
                outfile.write(f"FILE: {relative_path}\n")
                outfile.write("-" * 80 + "\n")
                
                try:
                    with open(file_path, 'r', encoding='utf-8', errors='replace') as infile:
                        outfile.write(infile.read())
                except Exception as e:
                    outfile.write(f"[Error reading file: {str(e)}]\n")
                    
                outfile.write("\n\n" + "="*80 + "\n\n")

    print(f"Successfully generated summary in {output_filename}")

if __name__ == '__main__':
    generate_repo_summary()
