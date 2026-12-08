#include<stdio.h>
#include<ctype.h>
#define max 20
int s[max];
int top=-1;
int isEmpty(){
    return top==-1;
}
void push(int x){
    if(top<max-1){
        s[++top]=x;
    }
}
int pop(){
    if(!isEmpty()){
        return s[top--];
    }
    return -1;
}
void evalpos(char *e){
    int i=0;
    int op1,op2;
    while(e[i]!='\0'){
        if(isalpha(e[i])){
            push(e[i]-'0');
        }
        else if(e[i]=='+'||e[i]=='-'||e[i]=='*'||e[i]=='/'){
           if(top<1){
                printf("Invalid");
                return;
           }
           op2=pop();
           op1=pop();
           switch(e[i]){
              case '+':push(op1+op2);break;
              case '-':push(op1-op2);break;
              case '*':push(op1*op2);break;
              case '/':push(op1/op2);break;
           }
        
        }
        else{
            printf("invalid");
            return;
        }
        i++;
    }
    if(top==0){
        printf("Result is:%d",pop());
    }
    else{
        printf("Invalid");
    }
}
int main(){
    char *e;
    char exp;
    printf("Enter:");
    scanf("%c",exp);
    e=exp;
    evalpos(e);
    return 0;
}