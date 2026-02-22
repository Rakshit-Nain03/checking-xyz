#include<iostream>
#include<map>
using namespace std;
void show(map<int,string> &k)
{
    cout<<"size:"<<k.size()<<endl;
    for(auto &it :k)
      cout<< it.first << it.second << endl;
}

int main()

    {
        map<int, string>m;
        m[1]= "hello";
        m[3]= "bye";
        m[2]= "25";
        m[4];
        cout <<m[5] << endl;
        show(m);
        for(auto &it :m)
        {
            cout<< it.first << it.second << endl;
        }
        //if(m.find(4)!= m.end())
        
            //cout<<"found";

        //else{
            //cout<<"not found";

        //cout<<"end of main"<<endl;
        m.erase(4);
        show(m);
        if(m.find(4)!=m.end())
           m.erase(4);
        else
            cout<<"not found"<<endl;
        show(m);
        auto it = m.find(6);
        m.erase(it);
        show(m);
        m.clear();
        show(m);     
        m.clear();
        m.insert({2,"rahul"});
        show(m);   


    }


