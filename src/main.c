void print(const char* str, int len);
int performance(void);
void wait_frame(void);
#define wait() wait_frame()

int str_len(const char* str) {
    int len = 0;
    while (str[len] != '\0') {
        len++;
    }
    return len;
}

int main(void) {
    const char* msg = "Hello, World!";
    print(msg, str_len(msg));

    int t0 = performance();
    wait();
    int t1 = performance();
    (void)t0;
    (void)t1;

    return 0;
}