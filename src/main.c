void print(const char* str, int len);
int performance(void);
void wait_frame(int ms);
void clear(void);
void render(void);
#define wait_0() wait_frame(0)
#define wait_1(ms) wait_frame(ms)
#define wait_GET(_0, _1, NAME, ...) NAME
#define wait(...) wait_GET(0, ##__VA_ARGS__, wait_1, wait_0)(__VA_ARGS__)

int str_len(const char* str) {
    int len = 0;
    while (str[len] != '\0') {
        len++;
    }
    return len;
}

int int_to_str(int val, char* out, int cap) {
    if (out == 0 || cap < 2) {
        return 0;
    }

    char tmp[16];
    int n = 0;

    int is_neg = (val < 0);

    do {
        int rem = val % 10;
        if (rem < 0) {
            rem = -rem;
        }
        tmp[n++] = (char)('0' + rem);
        val /= 10;
    } while (val != 0 && n < (int)sizeof(tmp));

    int pos = 0;
    if (is_neg && pos < cap - 1) {
        out[pos++] = '-';
    }

    while (n > 0 && pos < cap - 1) {
        out[pos++] = tmp[--n];
    }

    out[pos] = '\0';
    return pos;
}

int main(void) {
    const char* msg = "Hello, World!";
    print(msg, str_len(msg));

    // int t0 = performance();
    // wait(1000);
    // int t1 = performance();

	// char nstr1[16];
	// int len1 = int_to_str(t0, nstr1, sizeof(nstr1));
	// print(nstr1, len1);
	// char nstr2[16];
	// int len2 = int_to_str(t1 - t0, nstr2, sizeof(nstr2));
	// print(nstr2, len2);

    // (void)t0;
    // (void)t1;

	while (1) {
		clear();
		render();

		wait();
	}

    return 0;
}