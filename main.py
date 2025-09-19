import time
import re
import os

lyrics_file = "lyrics.lrc"

def clear_console():
    os.system('cls' if os.name == 'nt' else 'clear')

def parse_lrc(file_path):
    pattern = re.compile(r"\[(\d+):(\d+\.\d+)\](.*)")
    lyrics = []
    with open(file_path, "r", encoding="utf-8") as f:
        for line in f:
            match = pattern.match(line.strip())
            if match:
                minutes, seconds, text = match.groups()
                timestamp = float(minutes) * 60 + float(seconds)
                lyrics.append((timestamp, text.strip()))
    return lyrics

lyrics = parse_lrc(lyrics_file)

# ANSI styles
highlight = "\033[1;97m"   # Bright white bold
fade1 = "\033[37m"         # Light gray
fade2 = "\033[90m"         # Dark gray
reset = "\033[0m"

start_time = time.time()

for i, (timestamp, text) in enumerate(lyrics):
    while time.time() - start_time < timestamp:
        time.sleep(0.01)

    clear_console()

    # Show previous (faded), current (highlight), next (light gray)
    if i > 0:
        print(f"{fade2}{lyrics[i-1][1]}{reset}")   # Older line = darkest
    print(f"{highlight}{text}{reset}")             # Current line = big + bright
    if i+1 < len(lyrics):
        print(f"{fade1}{lyrics[i+1][1]}{reset}")   # Next line = light gray

print("\n✅ Song finished.")
# Wait a moment before exiting
time.sleep(2)