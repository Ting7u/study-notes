---
name: malloc
section: 3
summary: 在堆上申请一块指定字节数的内存。
seeAlso: [calloc, realloc, free]
---

## 头文件与原型

```c
#include <stdlib.h>

void *malloc(size_t size);
```

## 参数

| 名称 | 类型 | 说明 |
| --- | --- | --- |
| `size` | `size_t` | 需要申请的字节数（是字节数，不是元素个数）。 |

## 返回值

成功时返回指向这块内存起始位置的指针；失败时返回 `NULL`。申请到的内存里是未初始化的垃圾值，不会自动清零。

## 它是怎么工作的

局部变量放在栈上，函数一返回就没了。如果你需要一块“活得更久”的内存，或者大小要到运行时才知道，就用 `malloc` 向堆申请。

`malloc` 只负责“给你一块地”，不会帮你清零，也不会记住里面放的是什么类型。用完之后，必须自己调用 `free` 归还，否则这块内存会一直被占着（内存泄漏）。

**malloc 之后，指针和堆内存的关系**

```text
  stack (local variables)             heap (malloc'd)
  +----------------+                  +----+----+----+----+----+
  | arr = 0x1000   | ---------------> | 0  | 1  | 4  | 9  | 16 |
  +----------------+                  +----+----+----+----+----+
                                      0x1000  ...  (5 ints)
```

![alt text](image.png)

指针变量 `arr` 本身在栈上，它保存的是堆内存的起始地址。`free(arr)` 释放的是右边那块堆内存，不是 `arr` 这个变量。地址 `0x1000` 只是举例。

## 示例

申请 5 个 `int`，填入平方数后打印：

```c
#include <stdio.h>
#include <stdlib.h>

int main(void) {
    int *arr = malloc(5 * sizeof(*arr));
    if (arr == NULL) {
        fprintf(stderr, "malloc failed\n");
        return 1;
    }

    for (int i = 0; i < 5; i++) {
        arr[i] = i * i;
    }
    for (int i = 0; i < 5; i++) {
        printf("%d ", arr[i]);
    }
    printf("\n");

    free(arr);
    return 0;
}
```

输出：

```text
0 1 4 9 16
```

`sizeof(*arr)` 会随 `arr` 的类型自动变化，比写 `sizeof(int)` 更不容易出错。

## 常见的坑

- **不检查返回值**：`malloc` 可能返回 `NULL`，直接使用会崩溃。
- **忘记 `free`**：内存泄漏。反过来，同一块内存 `free` 两次也是错误的。
- **`free` 之后继续使用这个指针**（悬空指针）。
- **以为内存是 0**：`malloc` 不会清零，需要清零请用 `calloc`，或自己 `memset`。
- **越界读写**：申请了 5 个 `int`，却访问 `arr[5]`。
